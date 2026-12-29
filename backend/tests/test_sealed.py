import io
import os
import sys

import pytest
from app import sealed

pytestmark = pytest.mark.skipif(sys.platform != "win32", reason="uses the encryption built into Windows")
SALT = bytes(range(16))
KEY = bytes(range(32))


def make(path, data, key=KEY):
    with open(path, "wb") as raw:
        w = sealed.Writer(raw, key, SALT)
        for i in range(0, len(data), 99_991):
            w.write(data[i:i + 99_991])
        w.finish()
    return path


def read(path, key=KEY):
    out = io.BytesIO()
    sealed.unseal(path, out, key)
    return out.getvalue()


def test_windows_aes_gives_the_published_result():
    """AES-256-GCM, McGrew and Viega, test case 14."""
    got = sealed._Gcm(bytes(32)).seal(bytes(12), b"", bytes(16))
    assert got.hex() == "cea7403d4d606b6e074ec5d3baf39d18d0d1c8a799996bf0265b98b5d48ab919"


@pytest.mark.parametrize("size", [0, 1, sealed.PIECE - 1, sealed.PIECE, sealed.PIECE + 1, 2 * sealed.PIECE])
def test_what_goes_in_comes_out(tmp_path, size):
    data = os.urandom(size)
    path = make(tmp_path / "f", data)
    assert read(path) == data
    if size > 32:
        assert data[:32] not in path.read_bytes()
    assert path.read_bytes() != make(tmp_path / "g", data).read_bytes()   # never the same key twice


def test_any_change_is_noticed(tmp_path):
    path = make(tmp_path / "f", os.urandom(2 * sealed.PIECE + 500))
    good, h, p = path.read_bytes(), sealed.HEADER, sealed.PIECE + sealed.TAG
    one, two, three = good[h:h + p], good[h + p:h + 2 * p], good[h + 2 * p:]
    assert len(three) == 500 + sealed.TAG
    head = good[:h]
    flipped = bytearray(good)
    flipped[h + 1000] ^= 1
    for bad in (bytes(flipped), good[:-1], good + b"x", head, head + one, head + one + two, head + two + one + three,
                head + one + three, head + one + two + two + three, good[:40]):
        path.write_bytes(bad)
        with pytest.raises(sealed.SealError):
            read(path)


def test_a_wrong_key_is_told_from_damage(tmp_path):
    path = make(tmp_path / "f", b"hello")
    with pytest.raises(sealed.WrongKey):
        read(path, bytes(32))
    assert sealed.is_sealed(path) and sealed.salt_of(path) == SALT


def test_the_same_password_typed_another_way_still_opens():
    assert sealed.master_key("caf\u00e9 1234567", SALT) == sealed.master_key("cafe\u0301 1234567", SALT)
    assert sealed.master_key("cafe 1234567", SALT) != sealed.master_key("caf\u00e9 1234567", SALT)


def test_the_stored_key_is_tied_to_this_windows_account():
    kept = sealed.protect(KEY)
    assert KEY not in kept and sealed.unprotect(kept) == KEY
    with pytest.raises(sealed.SealError):
        sealed.unprotect(kept[:-5] + b"xxxxx")
