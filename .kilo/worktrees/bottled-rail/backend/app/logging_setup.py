import logging
from logging.handlers import RotatingFileHandler

from .config import LOGS_DIR

_FORMAT = "%(asctime)s %(levelname)s %(name)s: %(message)s"


def configure_logging(level: int = logging.INFO) -> None:
    """backend.log under %LOCALAPPDATA%\\VISTA\\logs (rotated at 2 MB x 5) plus
    stderr, which the desktop shell captures. Never log the API token."""
    root = logging.getLogger()
    if any(getattr(h, "_vista", False) for h in root.handlers):
        return
    formatter = logging.Formatter(_FORMAT)

    file_handler = RotatingFileHandler(LOGS_DIR / "backend.log", maxBytes=2_000_000, backupCount=5, encoding="utf-8")
    stream_handler = logging.StreamHandler()
    for handler in (file_handler, stream_handler):
        handler.setFormatter(formatter)
        handler._vista = True  # type: ignore[attr-defined]
        root.addHandler(handler)
    root.setLevel(level)
