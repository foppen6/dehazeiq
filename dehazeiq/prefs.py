"""Programinställningar som gäller alla projekt (exportmapp, autostädning)."""
import json
import os
import threading
from pathlib import Path

from .config import HOME

_FILE = HOME / "prefs.json"
_LOCK = threading.Lock()
DEFAULTS = {"export_dir": "", "export_subfolder": False, "caption_file": True, "autoclean_days": 14}


def load():
    try:
        d = json.loads(_FILE.read_text("utf-8"))
        d = d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return dict(DEFAULTS)
    if "v" not in d:  # tidigare stod undermapp per projekt på som standard – filerna hamnade inte där man valt
        d["export_subfolder"] = False
    return {**DEFAULTS, **{k: v for k, v in d.items() if k in DEFAULTS}}


def update(**kw):
    with _LOCK:
        d = load()
        for k, v in kw.items():
            if k in DEFAULTS and v is not None:
                d[k] = type(DEFAULTS[k])(v) if not isinstance(DEFAULTS[k], bool) else bool(v)
        if d["export_dir"] and not Path(d["export_dir"]).expanduser().is_dir():
            raise ValueError("Mappen finns inte")
        d["export_dir"] = str(Path(d["export_dir"]).expanduser()).rstrip("/\\") if d["export_dir"] else ""
        _FILE.parent.mkdir(parents=True, exist_ok=True)
        tmp = _FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(dict(d, v=2), ensure_ascii=False, indent=1), "utf-8")
        os.replace(tmp, _FILE)
        return d


def _sub(project_name):
    return " ".join("".join(ch if ch.isalnum() or ch in "-_ " else " " for ch in project_name).split()) or "DeHazeIQ"


def export_target(project_name):
    """Var exporterna hamnar (som text, utan att skapa något): (sökväg, finns)."""
    d = load()
    if not d["export_dir"]:
        return "", False
    base = Path(d["export_dir"]).expanduser()
    ok = base.is_dir()
    if d["export_subfolder"]:
        base = base / _sub(project_name)
    return str(base), ok


def export_dir(project_name):
    """Mappen exporterna kopieras till, eller None (stannar i projektmappen).
    Finns inte mappen (t.ex. utkopplad disk) höjs OSError så att exporten kan säga till."""
    d = load()
    if not d["export_dir"]:
        return None
    base = Path(d["export_dir"]).expanduser()
    if not base.is_dir():
        raise OSError(f"Exportmappen finns inte: {base}")
    if d["export_subfolder"]:
        base = base / _sub(project_name)
    base.mkdir(parents=True, exist_ok=True)
    return base
