"""Replacing hostnames and IP addresses with stable placeholders.

Used by reports ("host-1", "ip-1") and by the AI client, which sends
placeholders to the model and maps them back in its reply.
"""
import ipaddress
import re
from urllib.parse import urlsplit

_IPV4 = re.compile(r"(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?![\d.])")
_IPV6 = re.compile(r"(?<![0-9A-Za-z:])[0-9A-Fa-f]{0,4}(?::[0-9A-Fa-f]{0,4}){2,7}(?![0-9A-Za-z:])")
_HOSTNAME = re.compile(r"^(?=.{1,253}$)(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)*[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$")
_FOLDER = re.compile(r"^(?:[A-Za-z]:)?/[^/]")   # a project folder, as VISTA stores it
_URL_HOST = re.compile(r"\b[a-z][a-z0-9+.-]*://([^/\s:?#'\"<>]+)", re.I)


class Redactor:
    """Replaces every hostname and IP address with a stable placeholder."""

    def __init__(self, token: str = "{kind}-{n}") -> None:
        self.token = token
        self.mapping: dict[str, str] = {}
        self.originals: dict[str, str] = {}   # placeholder -> the text it replaced (first spelling seen)
        self._counts = {"host": 0, "ip": 0}
        self._domains: set[str] = set()   # e.g. "lab.internal": other names on it are redacted too

    def _token(self, value: str, kind: str) -> str:
        key = value.lower()
        if key not in self.mapping:
            self._counts[kind] += 1
            self.mapping[key] = self.token.format(kind=kind, KIND=kind.upper(), n=self._counts[kind])
            self.originals[self.mapping[key]] = value
        return self.mapping[key]

    def kind_of(self, placeholder: str) -> str:
        return "ip" if self.token.format(kind="ip", KIND="IP", n="") in placeholder else "host"

    def restore(self, s: str) -> str:
        """Puts the original names back (for a model's reply)."""
        for placeholder in sorted(self.originals, key=len, reverse=True):
            s = s.replace(placeholder, self.originals[placeholder])
        return s

    def learn_host(self, value: str | None) -> None:
        """Register a hostname or address so every later mention is replaced."""
        if not value or not isinstance(value, str):
            return
        value = value.strip()
        if _FOLDER.match(value):
            self._token(value, "host")
            return
        if "://" in value:
            value = urlsplit(value).hostname or ""
        value = value.split(":")[0] if value.count(":") == 1 else value  # host:port
        if not value:
            return
        try:
            ipaddress.ip_address(value)
            self._token(value, "ip")
        except ValueError:
            if _HOSTNAME.match(value) and not value.isdigit():
                self._token(value, "host")
                labels = value.lower().split(".")
                if len(labels) >= 3:
                    self._domains.add(".".join(labels[-2:]))

    def text(self, s: str) -> str:
        for m in _URL_HOST.finditer(s):
            self.learn_host(m.group(1).split("@")[-1])
        for domain in self._domains:
            for m in re.finditer(rf"(?<![A-Za-z0-9.-])(?:[A-Za-z0-9-]+\.)+{re.escape(domain)}(?![A-Za-z0-9-]|\.[A-Za-z0-9])", s, re.I):
                self.learn_host(m.group(0))
        # longest names first, so "web-01.lab.internal" wins over "lab.internal"
        hosts = [k for k, v in self.mapping.items() if self.kind_of(v) == "host"]
        for original in sorted(hosts, key=len, reverse=True):
            s = re.sub(rf"(?<![A-Za-z0-9.-]){re.escape(original)}(?![A-Za-z0-9-]|\.[A-Za-z0-9])", self.mapping[original], s, flags=re.I)
        s = _IPV4.sub(lambda m: self._token(m.group(0), "ip"), s)
        s = _IPV6.sub(self._ipv6, s)
        return s

    def _ipv6(self, m: re.Match) -> str:
        """A candidate is redacted only if it really parses as an IPv6 address
        (so times like 12:30:45 and MAC-like text are left alone)."""
        value = m.group(0)
        try:
            if isinstance(ipaddress.ip_address(value), ipaddress.IPv6Address):
                return self._token(value, "ip")
        except ValueError:
            pass
        return value

    def walk(self, value):
        if isinstance(value, str):
            return self.text(value)
        if isinstance(value, list):
            return [self.walk(v) for v in value]
        if isinstance(value, dict):
            return {k: self.walk(v) for k, v in value.items()}
        return value


