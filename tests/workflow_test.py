"""Test av arbetsflödesfunktionerna (v0.22–v0.31) med syntetiska klipp. Kräver bara FFmpeg.

Kör från projektroten:  python tests/workflow_test.py
Täcker: jobbkön som sparas, mallar, Gör film av valda klipp, dela/kapa/infoga i redigeraren,
musikbyte, Börja om + ångra, bildtext och hashtags, exportmapp, lagring/städning/arkivering,
minneskort och bulkändringar av klipp.
"""
import json
import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
WORK = Path(tempfile.mkdtemp(prefix="dehazeiq_wf_"))
os.environ["DEHAZEIQ_HOME"] = str(WORK / "home")
os.environ["DEHAZEIQ_NO_UPDATE_CHECK"] = "1"
sys.path.insert(0, str(ROOT / "tests"))

from smoke_test import make_media  # noqa: E402

from dehazeiq import pipeline  # noqa: E402
from dehazeiq.project import Project  # noqa: E402

OK = []


def check(name, cond, info=""):
    if not cond:
        raise AssertionError(f"{name} {info}")
    OK.append(name)
    print(f"  ✓ {name}")


def prog(frac=None, msg=None):
    pass


def main():
    t0 = time.time()
    media = WORK / "media"
    make_media(media)
    p = Project.create("Arbetsflöde")
    pipeline.auto(prog, p.id, [str(media)])
    pipeline.set_music(p.id, str(media / "music120.m4a"))
    p.reload()
    props = p.data["proposals"]
    check("auto ger förslag", len(props) >= 1)
    usable = [c["id"] for c in p.clips() if c.get("analysis") and not c.get("auto_excluded")]

    # --- jobbkön sparas och kan köras om efter omstart
    from dehazeiq.project import Jobs
    from dehazeiq.config import HOME
    q = HOME / "queue.json"
    q.write_text(json.dumps([{"id": "abc", "pid": p.id, "kind": "auto", "label": "Test", "lane": "main",
                              "project": "Arbetsflöde", "queued_at": 0, "ref": "dehazeiq.pipeline:analyze_all",
                              "args": [p.id]}]), "utf-8")
    j = Jobs()
    check("avbrutet jobb laddas", [t["state"] for t in j.queue()["interrupted"]] == ["interrupted"])
    check("glöm avbrutet jobb", j.dismiss("abc") and not j.queue()["interrupted"])

    # --- mallar
    from dehazeiq import templates
    from dehazeiq.config import PLATFORMS
    from dehazeiq import i18n
    t = templates.save("Mitt dykreel", p.data["settings"], {"auto": True, "platforms": ["reels", "x"],
                                                             "resolution": "720p"}, PLATFORMS, i18n.LANGS)
    check("mall sparas", templates.get(t["id"])["export"]["platforms"] == ["reels"])
    check("mall beskrivs", "exporterar" in templates.describe(t))
    templates.save("Mitt dykreel", {"format": "1:1"}, {}, PLATFORMS, i18n.LANGS)
    check("samma namn skriver över", len(templates.all_templates()) == 1)

    # --- gör film av valda klipp
    sel = usable[:3]
    ids = pipeline.from_clips(prog, p.id, sel, None, 12, "cinematic", False, 1)
    p.reload()
    pr = p.proposal(ids[0])
    used = {s["clip_id"] for s in pr["shots"]}
    check("bara valda klipp", used <= set(sel), used)
    check("alla valda klipp med", used == set(sel), used)

    # --- redigeraren: dela, kapa, infoga, musik
    from dehazeiq import editor
    pr = p.proposal(props[0]["id"])
    n0, l0 = len(pr["shots"]), pr["length"]
    d1 = pr["shots"][0]["duration"]
    pr = editor.apply(p, pr, "split", {"i": 0, "at": round(d1 / 2, 2)})
    check("dela ger ett klipp till", len(pr["shots"]) == n0 + 1 and abs(pr["length"] - l0) < 0.05)
    pr = editor.apply(p, pr, "trim_out", {"i": 0, "at": 0.4})
    check("kapa slutet", abs(pr["shots"][0]["duration"] - 0.4) < 0.01)
    s1 = pr["shots"][1]["src_start"]
    pr = editor.apply(p, pr, "trim_in", {"i": 1, "at": 0.3})
    check("kapa början flyttar källan", pr["shots"][1]["src_start"] > s1)
    bank = editor.bank(p, pr)
    if bank:
        pr = editor.apply(p, pr, "insert", {"at": 1, "alt": bank[0]})
        check("infoga från klippbanken", pr["shots"][1]["clip_id"] == bank[0]["clip_id"])
    p.replace_proposal(pr)
    from dehazeiq import musiclib
    musiclib.set_dirs([str(media)])
    musiclib.scan()
    tid = next(iter(musiclib.library()["tracks"]))
    pr = editor.apply(p, pr, "music", {"track": tid})
    check("byt låt", pr.get("music_track") == tid and pr.get("music"))
    pr = editor.apply(p, pr, "credit", {"show": False})
    check("dölj sluttexten", pr.get("credit_hidden") is True)
    pr = editor.apply(p, pr, "undo", {})
    check("ångra dölj sluttext", not pr.get("credit_hidden"))
    from dehazeiq import render as render_mod
    pr = editor.apply(p, pr, "credit", {"text": "Musik: Test – Testsson (CC BY)"})
    inv = render_mod.text_inventory(p, pr)
    check("textlistan visar musiktacket", any(x["kind"] == "credit" and "Testsson" in x["text"] for x in inv["items"]))
    pr = editor.apply(p, pr, "title", {"text": "Testtitel"})
    pr.setdefault("i18n", {})["en"] = {"title": "Test title"}
    check("titeln i textlistan", any(x["kind"] == "title" for x in render_mod.text_inventory(p, pr)["items"]))
    pr = editor.apply(p, pr, "title_remove", {})
    check("ta bort titel", not any(x["kind"] in ("title", "endcard") and "itel" in x["text"]
                                   for lg in ("sv", "en") for x in render_mod.text_inventory(p, pr, lg)["items"]))
    tr = dict(pr, style="trailer", title="Trailertitel", promo={})
    check("trailerns slutbild visar titeln", any(x["kind"] == "endcard" and "Trailertitel" in x["text"]
                                                 for x in render_mod.text_inventory(p, dict(tr, end_title_hidden=False))["items"]))
    check("ta bort titel från slutbilden", not any(x["kind"] == "endcard" for x in render_mod.text_inventory(p, tr)["items"]))
    pr.pop("i18n", None)
    pr = editor.apply(p, pr, "dive_text", {"show": False})
    check("dölj dykdata", pr.get("dive_hidden") is True)
    pr = editor.apply(p, pr, "music", {"track": "none"})
    check("ingen musik", not pr.get("music"))
    pr = editor.apply(p, pr, "undo", {})
    check("ångra musikbyte", pr.get("music_track") == tid)

    # --- bildtext och hashtags
    from dehazeiq import captions
    for pf in ("reels", "tiktok", "youtube", "shorts"):
        c = captions.make(p, pr, pf, "sv")
        check(f"bildtext {pf}", c["full"] and all(h.startswith("#") for h in c["hashtags"]))
    check("shorts-tagg", "#shorts" in captions.make(p, pr, "shorts")["hashtags"])

    # --- exportmapp, filnamn, bildtextfil
    from dehazeiq import prefs
    out = WORK / "export"
    out.mkdir()
    prefs.update(export_dir=str(out), export_subfolder=False)
    r = pipeline.export_for(prog, p.id, props[0]["id"], "reels", "720p", "sv")
    dest = Path(r["export_dir"])
    check("kopierad direkt till vald mapp", dest == out and (out / r["file"]).exists(), dest)
    check("export_path pekar på kopian", r["export_path"] == str(out / r["file"]))
    check("plattform i filnamnet", "Instagram Reels" in r["file"])
    check("bildtextfil", (dest / r["file"]).with_suffix(".text.txt").exists())
    gone = WORK / "utkopplad"
    gone.mkdir()
    prefs.update(export_dir=str(gone), export_subfolder=True)
    gone.rmdir()
    r2 = pipeline.export_for(prog, p.id, props[0]["id"], "tiktok", "720p", "sv")
    check("utkopplad exportmapp säger till", "export_error" in r2 and Path(r2["path"]).exists())
    prefs.update(export_dir=str(out), export_subfolder=False)
    try:
        prefs.update(export_dir=str(WORK / "finns-inte"))
        check("ogiltig exportmapp avvisas", False)
    except ValueError:
        check("ogiltig exportmapp avvisas", True)

    # --- Börja om och ångra
    p.reload()
    n = len(p.data["proposals"])
    p.data["proposals"][0]["favorite"] = True
    p.save()
    gone = p.clear_proposals(keep_favorites=True)
    p.reload()
    check("börja om behåller favorit", len(p.data["proposals"]) == 1 and gone == n - 1)
    check("ångra börja om", p.undo_clear() == n - 1 and len(Project(p.id).data["proposals"]) == n)

    # --- lagring
    from dehazeiq import storage
    o = storage.overview()
    check("lagringsöversikt", o["projects"] and o["projects"][0]["total"] > 0)
    freed = storage.clean_project(p.id, "exports")
    check("städa + exporter frigör plats", freed > 0, freed)
    p.reload()
    check("exporterad film i projektet borttagen", not (p.renders / r["file"]).exists())
    storage.clean_project(p.id, "archive")
    p.reload()
    check("arkiverad", p.data.get("archived") and not any(p.proxy_path(c["id"]).exists() for c in p.clips()
                                                         if not c.get("parent360") and not c.get("is_photo")))
    rr = pipeline.restore_proxies(prog, p.id)
    p.reload()
    check("återställd", rr["restored"] > 0 and not p.data.get("archived"))

    # --- minneskort
    from dehazeiq import cards
    card = WORK / "SDKORT"
    (card / "DCIM" / "100MEDIA").mkdir(parents=True)
    shutil.copy(media / "DSC_0412.MOV", card / "DCIM" / "100MEDIA" / "DSC_0412.MOV")  # finns redan i projektet
    shutil.copy(media / "blurry.mp4", card / "DCIM" / "100MEDIA" / "NY_0001.MP4")
    cards._roots = lambda: [card]
    cards.forget_cache()
    found = cards.cards(max_age=0)
    check("kortet hittas", len(found) == 1 and found[0]["files"] == 2)
    check("bara nya klipp räknas", found[0]["new"] == 1, found)

    print(f"\nOK: {len(OK)} kontroller på {time.time() - t0:.0f} s. Testdata i {WORK}")


if __name__ == "__main__":
    main()
