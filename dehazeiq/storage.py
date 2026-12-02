"""Lagring: hur mycket varje projekt tar, städning och arkivering.

Nivåer:
  light   – förhandsvisningar (utom favoriternas), klippförhandsvisningar, tillfälliga filer, bildcache
  exports – som light + exporterade filmer som redan kopierats till exportmappen
  archive – som exports + proxyfiler för klipp vars original finns kvar (kan göras om);
            projektet märks som arkiverat. Analys, förslag och exporter behålls.
"""
import shutil
import time
from pathlib import Path

from . import prefs
from .config import HOME, PROJECTS_DIR
from .project import Project, project_lock

CATS = {"proxies": "Proxyfiler (för redigering)", "views": "360-vyer", "pano": "360-material",
        "previews": "Förhandsvisningar", "exports": "Exporterade filmer", "shots": "Klippförhandsvisningar",
        "cache": "Tillfälligt och bildcache", "analysis": "Analys", "other": "Övrigt"}


def _size(p: Path) -> int:
    if p.is_file():
        try:
            return p.stat().st_size
        except OSError:
            return 0
    tot = 0
    for f in p.rglob("*"):
        try:
            if f.is_file():
                tot += f.stat().st_size
        except OSError:
            pass
    return tot


def project_usage(pdir: Path) -> dict:
    out = {k: 0 for k in CATS}
    for child in pdir.iterdir():
        name = child.name
        if name == "renders":
            for f in child.iterdir():
                if not f.is_file():
                    continue
                out["previews" if "_preview" in f.name else "exports"] += _size(f)
        elif name in ("proxies", "views", "pano", "shots", "cache", "analysis"):
            out[name] += _size(child)
        else:
            out["other"] += _size(child)
    return out


def overview():
    projects = []
    for pdir in sorted(PROJECTS_DIR.glob("*")):
        if not (pdir / "project.json").exists():
            continue
        try:
            p = Project(pdir.name)
        except (OSError, ValueError, FileNotFoundError):
            continue
        u = project_usage(pdir)
        projects.append({"id": pdir.name, "name": p.data.get("name", pdir.name), "archived": bool(p.data.get("archived")),
                         "clips": len(p.data.get("clips") or {}), "proposals": len(p.data.get("proposals") or []),
                         "used": u, "total": sum(u.values()),
                         "touched": (pdir / "project.json").stat().st_mtime})
    projects.sort(key=lambda x: -x["total"])
    other = {"models": _size(HOME / "models") if (HOME / "models").exists() else 0,
             "music": _size(HOME / "music") if (HOME / "music").exists() else 0}
    try:
        du = shutil.disk_usage(PROJECTS_DIR)
        disk = {"free": du.free, "total": du.total}
    except OSError:
        disk = {}
    return {"projects": projects, "cats": CATS, "other": other, "disk": disk,
            "export_dir": prefs.load().get("export_dir") or ""}


def _rm(f: Path) -> int:
    try:
        n = f.stat().st_size if f.is_file() else _size(f)
        if f.is_dir():
            shutil.rmtree(f, ignore_errors=True)
        else:
            f.unlink(missing_ok=True)
        return n
    except OSError:
        return 0


def clean_project(pid, level="light"):
    p = Project(pid)
    freed = 0
    keep_prev = {f"{x['id']}_preview" for x in p.data.get("proposals", []) if x.get("favorite")}
    if level == "archive":
        keep_prev = set()
    rd = p.dir / "renders"
    if rd.exists():
        dest = prefs.export_dir(p.data.get("name", pid)) if level in ("exports", "archive") else None
        for f in rd.iterdir():
            if not f.is_file():
                continue
            if "_preview" in f.name:
                if not any(f.name.startswith(k) for k in keep_prev):
                    freed += _rm(f)
            elif dest and f.suffix.lower() == ".mp4" and (dest / f.name).exists() \
                    and (dest / f.name).stat().st_size == f.stat().st_size:
                freed += _rm(f)  # finns redan i exportmappen
    for d in ("shots",):
        for f in (p.dir / d).glob("*") if (p.dir / d).exists() else []:
            freed += _rm(f)
    cache = p.dir / "cache"
    if cache.exists():
        for f in cache.iterdir():
            if f.name == "colorstats.json":
                continue
            freed += _rm(f)
    if level == "archive":
        for c in p.clips():
            px = p.proxy_path(c["id"])
            if px.exists() and c.get("path") and not c.get("parent360") and not c.get("is_photo") and Path(c["path"]).exists():
                freed += _rm(px)
        with project_lock():
            p.reload()
            p.data["archived"] = time.time()
            p.save()
    if level in ("exports", "archive"):  # förslagens länkar till filer som inte finns kvar
        with project_lock():
            p.reload()
            for x in p.data.get("proposals", []):
                r = x.get("renders") or {}
                for k in [k for k, v in r.items() if k != "v" and isinstance(v, str) and not (rd / v).exists()]:
                    r.pop(k, None)
            p.save()
    return freed


def clean(ids, level="light"):
    if level not in ("light", "exports", "archive"):
        level = "light"
    freed, done = 0, []
    for pid in ids:
        try:
            freed += clean_project(pid, level)
            done.append(pid)
        except (OSError, FileNotFoundError, ValueError) as e:
            print("Städning:", pid, e)
    return {"freed": freed, "projects": done, "overview": overview()}


def autoclean(days=None):
    """Vid start: ta bort klippförhandsvisningar och tillfälliga filer äldre än N dagar."""
    days = prefs.load().get("autoclean_days", 14) if days is None else days
    if not days:
        return 0
    cutoff = time.time() - float(days) * 86400
    freed = 0
    for pdir in PROJECTS_DIR.glob("*"):
        if (pdir / "project.json").exists():
            try:
                Project(pdir.name).purge_trash(older_than=3600)  # ångra Börja om gäller en timme
            except (OSError, ValueError, FileNotFoundError):
                pass
        for sub in ("shots", "cache/frames"):
            d = pdir / sub
            if not d.exists():
                continue
            for f in d.glob("*"):
                try:
                    if f.is_file() and f.stat().st_mtime < cutoff:
                        freed += _rm(f)
                except OSError:
                    pass
        cache = pdir / "cache"
        for f in cache.glob("dehazeiq_*") if cache.exists() else []:
            try:
                if f.stat().st_mtime < cutoff:
                    freed += _rm(f)
            except OSError:
                pass
    return freed
