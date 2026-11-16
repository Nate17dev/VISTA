"""Simple in-memory TTL cache for NVD lookups so we don't hit the API on
every health poll (previously this happened every poll - now cached)."""
import time
from threading import Lock

_lock = Lock()
_cache: dict[str, tuple[float, dict]] = {}


def get_cached(key: str, ttl_seconds: int):
    with _lock:
        entry = _cache.get(key)
        if not entry:
            return None
        ts, value = entry
        if time.time() - ts > ttl_seconds:
            del _cache[key]
            return None
        return value


def set_cached(key: str, value: dict):
    with _lock:
        _cache[key] = (time.time(), value)
