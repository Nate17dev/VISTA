"""The activity log. Every state change an operator or the pipeline makes is
recorded here, in the same transaction as the change where possible."""
import logging

from .models import db, Event

log = logging.getLogger(__name__)

LEVELS = {"info", "warning", "error"}


def _clip(value, limit: int):
    return value[:limit] if isinstance(value, str) and value else None


def record(kind: str, action: str, message: str, *, ref_type: str | None = None,
           ref_id: str | None = None, actor: str | None = None, level: str = "info",
           commit: bool = False) -> None:
    """Adds an event to the session. With commit=True it is written at once;
    otherwise it rides on the caller's commit. Never raises: losing an audit
    line must not fail the operation it describes."""
    try:
        db.session.add(Event(
            kind=kind[:20],
            action=action[:40],
            level=level if level in LEVELS else "info",
            message=message[:500],
            ref_type=_clip(ref_type, 20),
            ref_id=_clip(ref_id, 36),
            actor=_clip(actor.strip() if isinstance(actor, str) else None, 120),
        ))
        if commit:
            db.session.commit()
    except Exception:
        log.exception("could not record %s/%s event", kind, action)
