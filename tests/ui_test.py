"""Gränssnittstest i en riktig webbläsare (Playwright/Chromium), dator- och mobilstorlek.

Kör:  pip install playwright && python -m playwright install chromium && python tests/ui_test.py
Kontrollerar att varje vy visas utan JavaScript-fel, att sidan inte scrollar i sidled på mobil
och att de viktigaste rutorna går att öppna (hjälp, export, lagring, klippförhandsvisning, redigeraren).
"""
import os
import sys
import tempfile
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "tests"))
WORK = Path(tempfile.mkdtemp(prefix="dehazeiq_ui_"))
os.environ["DEHAZEIQ_HOME"] = str(WORK / "home")
os.environ["DEHAZEIQ_NO_UPDATE_CHECK"] = "1"

from smoke_test import make_media  # noqa: E402

from dehazeiq import pipeline  # noqa: E402
from dehazeiq.project import Project  # noqa: E402

PORT = 8791
BASE = f"http://127.0.0.1:{PORT}"  # inte localhost: på Mac kan det bli IPv6
VIEWS = ["import", "analyze", "proposals", "export", "music", "queue", "storage"]


def main():
    from playwright.sync_api import sync_playwright
    media = WORK / "media"
    make_media(media)
    p = Project.create("UI-test")
    pipeline.auto(lambda *a, **k: None, p.id, [str(media)])
    from dehazeiq import app
    threading.Thread(target=lambda: app.main(["--port", str(PORT), "--no-browser"]), daemon=True).start()
    import urllib.request
    for _ in range(60):  # vänta tills servern svarar
        try:
            urllib.request.urlopen(f"{BASE}/api/info", timeout=2)
            break
        except OSError:
            time.sleep(0.5)
    problems = []
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for w, h in ((1280, 860), (390, 844)):
            pg = b.new_page(viewport={"width": w, "height": h})
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.goto(f"{BASE}/")
            pg.wait_for_timeout(2000)
            pg.evaluate(f"localStorage.setItem('tv.pid', {p.id!r})")
            pg.reload()
            pg.wait_for_timeout(2000)

            def overflow(where):
                sw = pg.evaluate("document.documentElement.scrollWidth")
                if sw > w + 1:
                    problems.append(f"{w}px {where}: sidan är {sw}px bred")

            for v in VIEWS:
                pg.evaluate(f"state.view={v!r}; render()")
                pg.wait_for_timeout(900)
                overflow(v)
            pid = pg.evaluate("P().proposals[0].id")
            pg.evaluate(f"openEditor({pid!r})")
            pg.wait_for_timeout(1500)
            overflow("redigeraren")
            for tab in pg.evaluate("[...document.querySelectorAll('[data-edtab]')].map(b => b.dataset.edtab)"):
                pg.evaluate(f"state.ed.tab={tab!r}; render()")
                pg.wait_for_timeout(500)
                overflow(f"redigeraren/{tab}")
            pg.keyboard.press("F1")
            pg.wait_for_timeout(300)
            if not pg.locator(".helpmodal").count():
                problems.append(f"{w}px: hjälpen öppnas inte med F1")
            pg.keyboard.press("Escape")
            pg.evaluate("state.view='proposals'; render()")
            pg.wait_for_timeout(600)
            pg.locator("[data-qexport]").first.click()
            pg.wait_for_timeout(500)
            if not pg.locator(".xmodal").count():
                problems.append(f"{w}px: exportrutan öppnas inte")
            overflow("exportrutan")
            pg.keyboard.press("Escape")
            pg.evaluate("$('#modal').hidden = true; state.view='analyze'; state.filter='all'; render()")
            pg.wait_for_timeout(600)
            pg.locator("[data-cprev]").first.click()
            pg.wait_for_timeout(600)
            if not pg.locator(".cpvmodal").count():
                problems.append(f"{w}px: klippförhandsvisningen öppnas inte")
            problems += [f"{w}px JS-fel: {e}" for e in errs]
            pg.close()
        b.close()
    if problems:
        print("\n".join(problems))
        raise SystemExit(1)
    print("Gränssnittet OK i dator- och mobilstorlek.")


if __name__ == "__main__":
    main()
