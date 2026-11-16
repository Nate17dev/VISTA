"""Scan-target validation and destination policy.

Two independent questions, both required before any scanner runs:

1. Is the target well formed? `parse_target` accepts an http(s) URL or a
   bare hostname / IP address and rejects everything else - other schemes,
   embedded credentials, local paths, bad ports, control characters.
2. May VISTA send traffic there? `check_destination` resolves the host and
   checks *every* resulting address. Loopback, private, link-local and other
   internal ranges are refused unless the operator listed the host or range
   as a lab target; cloud metadata endpoints are refused always.

Validation is not authorization: the host must also be a registered asset
with a recorded authorization, and the operator confirms permission for each
scan. Resolution is repeated immediately before each scanner starts to
narrow DNS-rebinding windows; a scanner resolves the name again itself, so a
residual time-of-check gap remains and is documented rather than hidden.
"""
import ipaddress
import re
import socket
from dataclasses import dataclass
from urllib.parse import urlsplit

from ..security import InvalidTarget, normalize_target

MAX_URL_LENGTH = 2048
_FORBIDDEN_CHARS = re.compile(r"[\x00-\x20\x7f\\<>\"'`{}|^]")
_DRIVE_PATH = re.compile(r"^[a-z]:[\\/]", re.I)

# Instance-metadata services: never a legitimate scan target.
METADATA_ADDRESSES = {
    ipaddress.ip_address("169.254.169.254"),   # AWS, GCP, Azure, OpenStack
    ipaddress.ip_address("169.254.170.2"),     # AWS ECS task metadata
    ipaddress.ip_address("100.100.100.200"),   # Alibaba Cloud
    ipaddress.ip_address("fd00:ec2::254"),     # AWS IPv6
}
METADATA_HOSTNAMES = {"metadata.google.internal", "metadata", "instance-data", "instance-data.ec2.internal"}


class DestinationRefused(InvalidTarget):
    """The target is well formed but VISTA will not send traffic there."""


@dataclass(frozen=True)
class Target:
    host: str                 # normalized hostname or IP
    scheme: str | None        # "http" / "https" / None for a bare host
    port: int | None
    path: str                 # "" or "/path?query"

    @property
    def url(self) -> str | None:
        if not self.scheme:
            return None
        host = f"[{self.host}]" if ":" in self.host else self.host
        default = {"http": 80, "https": 443}[self.scheme]
        port = f":{self.port}" if self.port and self.port != default else ""
        return f"{self.scheme}://{host}{port}{self.path}"

    @property
    def effective_port(self) -> int | None:
        if self.port:
            return self.port
        return {"http": 80, "https": 443}.get(self.scheme or "")

    def for_scanner(self) -> str:
        """What is handed to a scanner: the URL when there is one, else the host."""
        return self.url or self.host


def parse_target(raw) -> Target:
    if not isinstance(raw, str):
        raise InvalidTarget("target must be a string")
    value = raw.strip()
    if not value:
        raise InvalidTarget("target is required")
    if len(value) > MAX_URL_LENGTH:
        raise InvalidTarget("target is too long")
    if _FORBIDDEN_CHARS.search(value):
        raise InvalidTarget("target contains characters that are not allowed")
    if value.startswith(("/", ".")) or _DRIVE_PATH.match(value) or value.lower().startswith("file:"):
        raise InvalidTarget("local paths are not scan targets")

    if "://" not in value:
        if "/" in value or "?" in value or "#" in value or "@" in value:
            raise InvalidTarget("use a full http:// or https:// URL, or a bare hostname or IP")
        host, port = value, None
        if value.count(":") == 1:          # host:port (not IPv6)
            host, port_text = value.split(":")
            port = _port(port_text)
        return Target(host=normalize_target(host), scheme=None, port=port, path="")

    parts = urlsplit(value)
    scheme = parts.scheme.lower()
    if scheme not in ("http", "https"):
        raise InvalidTarget("only http:// and https:// URLs can be scanned")
    if parts.username is not None or parts.password is not None or "@" in parts.netloc:
        raise InvalidTarget("URLs with embedded credentials are not accepted")
    if parts.fragment:
        raise InvalidTarget("URL fragments are not accepted")
    if not parts.hostname:
        raise InvalidTarget("the URL has no hostname")
    try:
        port = parts.port
    except ValueError:
        raise InvalidTarget("the URL has an invalid port") from None
    if port is not None and not 1 <= port <= 65535:
        raise InvalidTarget("the URL has an invalid port")
    path = parts.path or ""
    if parts.query:
        path += "?" + parts.query
    return Target(host=normalize_target(parts.hostname), scheme=scheme, port=port, path=path)


def _port(text: str) -> int:
    if not text.isdigit() or not 1 <= int(text) <= 65535:
        raise InvalidTarget("port must be between 1 and 65535")
    return int(text)


def _internal(ip: ipaddress.IPv4Address | ipaddress.IPv6Address) -> str | None:
    """Why an address is internal, or None if it is public."""
    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped:
        return _internal(ip.ipv4_mapped)
    if ip.is_loopback:
        return "loopback"
    if ip.is_unspecified or ip.is_reserved:
        return "reserved"
    if ip.is_link_local:
        return "link-local"
    if ip.is_multicast:
        return "multicast"
    if ip.is_private:
        return "private network"
    if isinstance(ip, ipaddress.IPv4Address) and ip in ipaddress.ip_network("100.64.0.0/10"):
        return "carrier-grade NAT"
    return None


def _allowed_by_lab(host: str, ip, lab_targets: list[str]) -> bool:
    for entry in lab_targets:
        try:
            if ip in ipaddress.ip_network(entry, strict=False):
                return True
        except ValueError:
            if host == entry or host.endswith("." + entry):
                return True
    return False


def resolve(host: str) -> list:
    try:
        return [ipaddress.ip_address(host)]
    except ValueError:
        pass
    try:
        infos = socket.getaddrinfo(host, None, proto=socket.IPPROTO_TCP)
    except (socket.gaierror, UnicodeError, OSError) as exc:
        raise DestinationRefused(f"{host} could not be resolved ({exc.args[-1] if exc.args else exc})") from None
    addresses = []
    for info in infos:
        ip = ipaddress.ip_address(info[4][0].split("%")[0])
        if ip not in addresses:
            addresses.append(ip)
    if not addresses:
        raise DestinationRefused(f"{host} did not resolve to any address")
    return addresses


def check_destination(target: Target, lab_targets: list[str], resolver=resolve) -> list[str]:
    """Returns the resolved addresses if every one of them may be scanned,
    else raises DestinationRefused naming the offending address."""
    if target.host in METADATA_HOSTNAMES:
        raise DestinationRefused("cloud metadata endpoints are never scanned")
    addresses = resolver(target.host)
    for ip in addresses:
        if ip in METADATA_ADDRESSES or (isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped in METADATA_ADDRESSES):
            raise DestinationRefused("cloud metadata endpoints are never scanned")
        reason = _internal(ip)
        if reason and not _allowed_by_lab(target.host, ip, lab_targets):
            raise DestinationRefused(
                f"{target.host} resolves to {ip} ({reason}). Internal destinations are refused unless listed as a lab "
                "target in Settings → Security.")
    return [str(ip) for ip in addresses]
