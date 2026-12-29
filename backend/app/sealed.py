"""Files locked with a password, using the encryption built into Windows.

A password is stretched with scrypt into a master key. Every file gets a key
of its own from that master key and a random value, and is encrypted with
AES-256-GCM in pieces of 1 MB. Each piece's nonce holds its number and
whether it is the last, so pieces cannot be changed, swapped, removed or cut
off without it being noticed.

  header  magic 8 · scrypt salt 16 · file salt 32 · check 16
  piece   ciphertext · tag 16          (nonce: number 8 · last 4)

The header is part of what every piece authenticates. `check` tells a wrong
password from a damaged file. Windows' own CNG does the AES, so there is no
extra library to ship; DPAPI ties the stored master key to the Windows
account, so automatic backups work without the password being kept anywhere.
"""
import ctypes
import hashlib
import hmac
import os
import struct
import sys
import unicodedata
from ctypes import wintypes

MAGIC = b"VISTABK1"
HEADER = len(MAGIC) + 16 + 32 + 16
PIECE = 1024 * 1024
TAG = 16
MIN_PASSWORD = 10
MAX_PASSWORD = 200
_ENTROPY = b"VISTA backup key"


class SealError(Exception):
    """Damaged, altered, or not a locked file."""


class WrongKey(SealError):
    pass


# ── Windows ──────────────────────────────────────────────────────────
class _AuthInfo(ctypes.Structure):
    _fields_ = [("cbSize", wintypes.ULONG), ("dwInfoVersion", wintypes.ULONG),
                ("pbNonce", ctypes.c_void_p), ("cbNonce", wintypes.ULONG),
                ("pbAuthData", ctypes.c_void_p), ("cbAuthData", wintypes.ULONG),
                ("pbTag", ctypes.c_void_p), ("cbTag", wintypes.ULONG),
                ("pbMacContext", ctypes.c_void_p), ("cbMacContext", wintypes.ULONG),
                ("cbAAD", wintypes.ULONG), ("cbData", ctypes.c_ulonglong), ("dwFlags", wintypes.ULONG)]


class _Blob(ctypes.Structure):
    _fields_ = [("cbData", wintypes.DWORD), ("pbData", ctypes.c_void_p)]


def available() -> bool:
    return sys.platform == "win32"


def _bcrypt():
    if not available():
        raise SealError("locked backups need Windows")
    lib = ctypes.WinDLL("bcrypt")
    p, u = ctypes.c_void_p, wintypes.ULONG
    lib.BCryptOpenAlgorithmProvider.argtypes = [ctypes.POINTER(p), wintypes.LPCWSTR, wintypes.LPCWSTR, u]
    lib.BCryptSetProperty.argtypes = [p, wintypes.LPCWSTR, p, u, u]
    lib.BCryptGenerateSymmetricKey.argtypes = [p, ctypes.POINTER(p), p, u, p, u, u]
    lib.BCryptEncrypt.argtypes = lib.BCryptDecrypt.argtypes = [p, p, u, p, p, u, p, u, ctypes.POINTER(u), u]
    lib.BCryptDestroyKey.argtypes = [p]
    lib.BCryptCloseAlgorithmProvider.argtypes = [p, u]
    for name in ("BCryptOpenAlgorithmProvider", "BCryptSetProperty", "BCryptGenerateSymmetricKey", "BCryptEncrypt", "BCryptDecrypt"):
        getattr(lib, name).restype = ctypes.c_long
    return lib


class _Gcm:
    """AES-256-GCM with one key."""

    def __init__(self, key: bytes):
        self._lib = _bcrypt()
        self._alg, self._key = ctypes.c_void_p(), ctypes.c_void_p()
        self._must(self._lib.BCryptOpenAlgorithmProvider(ctypes.byref(self._alg), "AES", None, 0))
        mode = ctypes.create_unicode_buffer("ChainingModeGCM")
        self._must(self._lib.BCryptSetProperty(self._alg, "ChainingMode", mode, ctypes.sizeof(mode), 0))
        self._must(self._lib.BCryptGenerateSymmetricKey(self._alg, ctypes.byref(self._key), None, 0, key, len(key), 0))

    @staticmethod
    def _must(status: int) -> None:
        if status != 0:
            raise OSError(f"Windows encryption failed (0x{status & 0xFFFFFFFF:08x})")

    def _call(self, fn, nonce: bytes, aad: bytes, data: bytes, tag) -> tuple[int, bytes]:
        n, a = ctypes.create_string_buffer(nonce, len(nonce)), ctypes.create_string_buffer(aad, len(aad))
        info = _AuthInfo(cbSize=ctypes.sizeof(_AuthInfo), dwInfoVersion=1, pbNonce=ctypes.addressof(n), cbNonce=len(nonce),
                         pbAuthData=ctypes.addressof(a), cbAuthData=len(aad), pbTag=ctypes.addressof(tag), cbTag=TAG)
        out, done = ctypes.create_string_buffer(max(len(data), 1)), wintypes.ULONG()
        status = fn(self._key, data, len(data), ctypes.byref(info), None, 0, out, len(data), ctypes.byref(done), 0)
        return status, out.raw[:len(data)]

    def seal(self, nonce: bytes, aad: bytes, data: bytes) -> bytes:
        tag = ctypes.create_string_buffer(TAG)
        status, out = self._call(self._lib.BCryptEncrypt, nonce, aad, data, tag)
        self._must(status)
        return out + tag.raw

    def open(self, nonce: bytes, aad: bytes, sealed: bytes) -> bytes:
        tag = ctypes.create_string_buffer(sealed[-TAG:], TAG)
        status, out = self._call(self._lib.BCryptDecrypt, nonce, aad, sealed[:-TAG], tag)
        if status & 0xFFFFFFFF == 0xC000A002:  # STATUS_AUTH_TAG_MISMATCH
            raise SealError("altered or damaged")
        self._must(status)
        return out

    def close(self) -> None:
        if self._key:
            self._lib.BCryptDestroyKey(self._key)
            self._key = ctypes.c_void_p()
        if self._alg:
            self._lib.BCryptCloseAlgorithmProvider(self._alg, 0)
            self._alg = ctypes.c_void_p()


def _dpapi(name: str, data: bytes) -> bytes:
    if not available():
        raise SealError("locked backups need Windows")
    crypt, kernel = ctypes.WinDLL("crypt32", use_last_error=True), ctypes.WinDLL("kernel32")
    kernel.LocalFree.argtypes = [ctypes.c_void_p]
    fn = getattr(crypt, name)
    pb = ctypes.POINTER(_Blob)
    fn.argtypes = [pb, ctypes.c_void_p, pb, ctypes.c_void_p, ctypes.c_void_p, wintypes.DWORD, pb]
    fn.restype = wintypes.BOOL
    d, e = ctypes.create_string_buffer(data, len(data)), ctypes.create_string_buffer(_ENTROPY, len(_ENTROPY))
    out = _Blob()
    if not fn(_Blob(len(data), ctypes.addressof(d)), None, _Blob(len(_ENTROPY), ctypes.addressof(e)), None, None, 1, out):  # 1: no windows
        raise SealError("Windows could not open the stored key")
    try:
        return ctypes.string_at(out.pbData, out.cbData)
    finally:
        kernel.LocalFree(out.pbData)


def protect(key: bytes) -> bytes:
    """For this Windows account on this computer only."""
    return _dpapi("CryptProtectData", key)


def unprotect(blob: bytes) -> bytes:
    return _dpapi("CryptUnprotectData", blob)


# ── keys ─────────────────────────────────────────────────────────────
def master_key(password: str, salt: bytes) -> bytes:
    text = unicodedata.normalize("NFC", password).encode("utf-8")
    return hashlib.scrypt(text, salt=salt, n=2 ** 17, r=8, p=1, maxmem=2 ** 28, dklen=32)


def _derive(master: bytes, label: bytes) -> bytes:
    return hmac.new(master, label, hashlib.sha256).digest()


def _check(master: bytes, start: bytes) -> bytes:
    return _derive(master, b"check" + start)[:16]


def _nonce(number: int, last: bool) -> bytes:
    return struct.pack(">QI", number, int(last))


# ── files ────────────────────────────────────────────────────────────
class Writer:
    """A write-only file that encrypts what passes through it. close() ends it;
    a file that was never closed cannot be opened again."""

    def __init__(self, raw, master: bytes, salt: bytes):
        start = MAGIC + salt + os.urandom(32)
        self._raw, self._header = raw, start + _check(master, start)
        self._gcm = _Gcm(_derive(master, b"file" + start))
        self._buffer, self._number = bytearray(), 0
        raw.write(self._header)

    def write(self, data) -> int:
        self._buffer += data
        while len(self._buffer) > PIECE:  # the last piece is only known at the end
            self._piece(bytes(self._buffer[:PIECE]), False)
            del self._buffer[:PIECE]
        return len(data)

    def flush(self) -> None:
        self._raw.flush()

    def _piece(self, data: bytes, last: bool) -> None:
        self._raw.write(self._gcm.seal(_nonce(self._number, last), self._header, data))
        self._number += 1

    def finish(self) -> None:
        self._piece(bytes(self._buffer), True)
        self.abandon()

    def abandon(self) -> None:
        self._buffer = bytearray()
        self._gcm.close()


def is_sealed(path) -> bool:
    with open(path, "rb") as fh:
        return fh.read(len(MAGIC)) == MAGIC


def salt_of(path) -> bytes:
    with open(path, "rb") as fh:
        header = fh.read(HEADER)
    if len(header) != HEADER or not header.startswith(MAGIC):
        raise SealError("not a locked file")
    return header[len(MAGIC):len(MAGIC) + 16]


def unseal(path, out, master: bytes) -> None:
    """Writes the contents to `out`. Until it returns, what was written must not be used."""
    with open(path, "rb") as raw:
        header = raw.read(HEADER)
        if len(header) != HEADER or not header.startswith(MAGIC):
            raise SealError("not a locked file")
        start = header[:-16]
        if not hmac.compare_digest(_check(master, start), header[-16:]):
            raise WrongKey("wrong password")
        gcm, number = _Gcm(_derive(master, b"file" + start)), 0
        try:
            piece = raw.read(PIECE + TAG)
            while True:
                following = raw.read(PIECE + TAG)
                if len(piece) < TAG:
                    raise SealError("cut off")
                out.write(gcm.open(_nonce(number, not following), header, piece))
                if not following:
                    return
                piece, number = following, number + 1
        finally:
            gcm.close()
