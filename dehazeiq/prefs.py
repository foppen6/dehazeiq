"""Programinställningar som gäller alla projekt (exportmapp, autostädning)."""
import json
import os
import threading
from pathlib import Path

from .config import HOME

_FILE = HOME / "prefs.json"
_LOCK = threading.Lock()
DEFAULTS = {"export_dir": "", "export_subfolder": True, "caption_file": True, "autoclean_days": 14}


def load():
    try:
        d = json.loads(_FILE.read_text("utf-8"))
        return {**DEFAULTS, **(d if isinstance(d, dict) else {})}
    except (OSError, ValueError):
        return dict(DEFAULTS)


def update(**kw):
    with _LOCK:
        d = load()
        for k, v in kw.items():
            if k in DEFAULTS and v is not None:
                d[k] = type(DEFAULTS[k])(v) if not isinstance(DEFAULTS[k], bool) else bool(v)
        if d["export_dir"] and not Path(d["export_dir"]).expanduser().is_dir():
            raise ValueError("Mappen finns inte")
        _FILE.parent.mkdir(parents=True, exist_ok=True)
        tmp = _FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(d, ensure_ascii=False, indent=1), "utf-8")
        os.replace(tmp, _FILE)
        return d


def export_dir(project_name):
    """Mappen exporterna kopieras till, eller None (stannar i projektmappen)."""
    d = load()
    if not d["export_dir"]:
        return None
    base = Path(d["export_dir"]).expanduser()
    if not base.is_dir():
        return None
    if d["export_subfolder"]:
        safe = " ".join("".join(ch if ch.isalnum() or ch in "-_ " else " " for ch in project_name).split()) or "DeHazeIQ"
        base = base / safe
    base.mkdir(parents=True, exist_ok=True)
    return base
