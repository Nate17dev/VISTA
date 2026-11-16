"""Target validation and the destination (SSRF) policy."""
import ipaddress

import pytest

from app.scanning import settings as scan_settings, targets
from app.scanning.targets import DestinationRefused, InvalidTarget, check_destination, parse_target


# ── well-formed targets ───────────────────────────────────────────────
@pytest.mark.parametrize("raw, host, scheme, port, url", [
    ("https://App.Lab.Internal/login?next=/", "app.lab.internal", "https", None, "https://app.lab.internal/login?next=/"),
    ("http://10.0.0.5:8080", "10.0.0.5", "http", 8080, "http://10.0.0.5:8080"),
    ("https://10.0.0.5:443/", "10.0.0.5", "https", 443, "https://10.0.0.5/"),
    ("http://[::1]:8080/", "::1", "http", 8080, "http://[::1]:8080/"),
    ("web-01.lab", "web-01.lab", None, None, None),
    ("192.0.2.10", "192.0.2.10", None, None, None),
    ("192.0.2.10:8443", "192.0.2.10", None, 8443, None),
])
def test_valid_targets(raw, host, scheme, port, url):
    t = parse_target(raw)
    assert (t.host, t.scheme, t.port, t.url) == (host, scheme, port, url)


def test_effective_port_and_scanner_form():
    assert parse_target("https://h.lab").effective_port == 443
    assert parse_target("http://h.lab").effective_port == 80
    assert parse_target("h.lab").effective_port is None
    assert parse_target("h.lab").for_scanner() == "h.lab"
    assert parse_target("https://h.lab/x").for_scanner() == "https://h.lab/x"


# ── rejected input (including command-injection attempts) ─────────────
@pytest.mark.parametrize("raw", [
    "", "   ", None, 42,
    "ftp://h.lab/", "file:///etc/passwd", "gopher://h.lab", "javascript:alert(1)",
    "https://user:pass@h.lab/", "https://user@h.lab/", "http://h.lab@evil.example/",
    "C:\\Windows\\System32", "/etc/passwd", "\\\\server\\share", "./local",
    "http://h.lab:0/", "http://h.lab:65536/", "http://h.lab:port/", "h.lab:99999",
    "http:///path-only", "https://h.lab/#frag",
    "h.lab; rm -rf /", "h.lab && calc.exe", "h.lab|nc x 1", "$(whoami).lab", "`id`.lab", "h.lab\n-iL x",
    "-iL targets.txt", "--script=x", "h.lab -p-", "h lab", "h.lab/admin", "10.0.0.0/8",
    "http://h.lab/<script>", "a" * 3000,
])
def test_invalid_targets_are_rejected(raw):
    with pytest.raises(InvalidTarget):
        parse_target(raw)


# ── destination policy ────────────────────────────────────────────────
def resolver(*addresses):
    return lambda host: [ipaddress.ip_address(a) for a in addresses]


def test_public_destination_is_allowed():
    assert check_destination(parse_target("https://example.org"), [], resolver("93.184.216.34")) == ["93.184.216.34"]


@pytest.mark.parametrize("address, reason", [
    ("127.0.0.1", "loopback"), ("::1", "loopback"), ("10.1.2.3", "private"), ("172.16.5.5", "private"),
    ("192.168.1.10", "private"), ("169.254.10.10", "link-local"), ("fe80::1", "link-local"), ("fc00::1", "private"),
    ("100.64.1.1", "carrier-grade NAT"), ("0.0.0.0", "reserved"), ("224.0.0.1", "multicast"),
    ("::ffff:10.0.0.1", "private"),
])
def test_internal_destinations_are_refused_by_default(address, reason):
    with pytest.raises(DestinationRefused, match=reason):
        check_destination(parse_target("http://h.lab"), [], resolver(address))


def test_every_resolved_address_is_checked():
    # A name that resolves to a public and a private address is refused.
    with pytest.raises(DestinationRefused, match="10.0.0.9"):
        check_destination(parse_target("h.example"), [], resolver("93.184.216.34", "10.0.0.9"))


def test_lab_allowlist_by_range_and_by_name():
    assert check_destination(parse_target("h.lab"), ["10.20.0.0/24"], resolver("10.20.0.15")) == ["10.20.0.15"]
    assert check_destination(parse_target("web.corp.lab"), ["corp.lab"], resolver("10.9.9.9"))
    with pytest.raises(DestinationRefused):
        check_destination(parse_target("h.lab"), ["10.20.0.0/24"], resolver("10.21.0.15"))
    with pytest.raises(DestinationRefused):
        check_destination(parse_target("evilcorp.lab"), ["corp.lab"], resolver("10.9.9.9"))


@pytest.mark.parametrize("address", ["169.254.169.254", "169.254.170.2", "100.100.100.200", "fd00:ec2::254", "::ffff:169.254.169.254"])
def test_cloud_metadata_is_refused_even_when_lab_ranges_cover_it(address):
    with pytest.raises(DestinationRefused, match="metadata"):
        check_destination(parse_target("h.lab"), ["169.254.0.0/16", "100.64.0.0/10", "fd00::/8"], resolver(address))


def test_metadata_hostname_is_refused_without_resolving():
    calls = []
    with pytest.raises(DestinationRefused, match="metadata"):
        check_destination(parse_target("metadata.google.internal"), [], lambda h: calls.append(h) or [])
    assert calls == []


def test_unresolvable_host_is_refused(monkeypatch):
    import socket

    def fail(*a, **k):
        raise socket.gaierror(11001, "getaddrinfo failed")
    monkeypatch.setattr(targets.socket, "getaddrinfo", fail)
    with pytest.raises(DestinationRefused, match="could not be resolved"):
        check_destination(parse_target("nope.invalid"), [])


# ── lab target settings ───────────────────────────────────────────────
def test_lab_target_settings_are_validated():
    ok = scan_settings.validate_defaults({"security": {"lab_targets": ["10.20.0.0/24", "LAB.Internal", "127.0.0.1"]}})
    assert ok["security"]["lab_targets"] == ["10.20.0.0/24", "127.0.0.1/32", "lab.internal"]
    for bad in (["0.0.0.0/0"], ["10.0.0.0/7"], ["not a host!"], "10.0.0.0/8", [""]):
        with pytest.raises(scan_settings.SettingsError):
            scan_settings.validate_defaults({"security": {"lab_targets": bad}})
