"""Bildtext och hashtags till inlägget – per plattform, ur det AI:n redan vet om filmen:
vad som händer i klippen, vilka djur som syns, dyket (djup, temperatur, plats) och stilen."""
import re
import time
from collections import Counter

from .cliptext import SV_EN

LIMITS = {  # (max hashtags, max tecken i texten)
    "reels": (12, 2200), "feed": (12, 2200), "tiktok": (5, 2200), "shorts": (4, 5000),
    "youtube": (5, 5000), "facebook": (4, 5000), "square": (10, 2200),
}
BASE_TAGS = {  # alltid relevanta för dyk / resa
    "dive": ["scubadiving", "underwater", "underwaterphotography", "dykning", "ocean"],
    "travel": ["travel", "resa", "adventure", "explore"],
}
STYLE_TAGS = {"cinematic": ["cinematic"], "calm": ["calm", "relax"], "action": ["action"],
              "documentary": ["nature"], "musicvideo": ["music"], "playful": ["fun"]}
GENERIC = {"okänt djur", "djur", "okänd", "", "unknown", "landskap", "människa", "dykare", "undervatten",
           "under vattnet", "vatten", "natur", "himmel", "sand", "sandbotten", "botten", "hav", "havet", "ytan", "övrigt"}
EMOJI = {"bläckfisk": "🐙", "octopus": "🐙", "haj": "🦈", "shark": "🦈", "sköldpadda": "🐢", "turtle": "🐢",
         "krabba": "🦀", "crab": "🦀", "räka": "🦐", "shrimp": "🦐", "säl": "🦭", "seal": "🦭", "delfin": "🐬",
         "val": "🐋", "manet": "🪼", "fisk": "🐟", "fish": "🐟", "korall": "🪸"}


def _tag(word):
    w = re.sub(r"[^\wåäöÅÄÖ]", "", word.lower().replace(" ", ""))
    return w if 2 < len(w) <= 30 else ""


def facts(project, prop):
    """Det som är känt om filmen: motiv, vad som händer, dyk och plats."""
    clips = {c["id"]: c for c in project.clips()}
    used = [clips[s["clip_id"]] for s in prop.get("shots", []) if s.get("clip_id") in clips]
    subjects, scored = Counter(), {}
    for c in used:
        for t in ((c.get("analysis") or {}).get("tags") or []):
            for part in re.split(r"\s+och\s+|,|/", t.lower()) if isinstance(t, str) else []:
                part = part.strip()
                if part and part not in GENERIC:
                    subjects[part] += 1
        for f in ((c.get("vlm") or {}).get("frames") or []):
            for key in ("species", "subject"):
                v = (f.get(key) or "").strip().lower()
                if v and v not in GENERIC:
                    subjects[v] += 2
            w = (f.get("what") or "").strip()
            if w:
                sc = float(f.get("fun") or 0) + float(f.get("beauty") or 0)
                scored[w] = max(scored.get(w, 0), sc)
    whats = sorted(scored, key=lambda w: -scored[w])
    underwater = sum(1 for c in used if (c.get("analysis") or {}).get("underwater")) >= max(1, len(used) // 2)
    dive = None
    dives = ((project.data.get("divelog") or {}).get("dives") or [])
    if dives and underwater:
        d = max(dives, key=lambda d: d.get("max_depth") or 0)
        dive = {"depth": d.get("max_depth"), "temp": d.get("min_temp"), "site": d.get("site") or d.get("location") or "",
                "number": d.get("number")}
    when = min((c.get("created") or 0) for c in used) if used else 0
    return {"subjects": [s for s, _ in subjects.most_common(6)], "whats": whats[:4], "underwater": underwater,
            "dive": dive, "when": when, "title": prop.get("title") or "", "style": prop.get("style") or "",
            "story": prop.get("story") or ""}


def _hashtags(f, platform, lang):
    n = LIMITS.get(platform, (8, 2200))[0]
    tags = []
    for s in f["subjects"][:4]:
        for word in ((SV_EN.get(s, ""),) if lang == "en" else (s, SV_EN.get(s, ""))):
            t = _tag(word)
            if t and t not in tags:
                tags.append(t)
    tags = tags[:max(2, n - 3)]  # plats kvar för de breda taggarna
    base = BASE_TAGS["dive"] if f["underwater"] else BASE_TAGS["travel"]
    if lang != "sv":
        base = [b for b in base if b not in ("dykning", "resa")]
    tags += [b for b in base + STYLE_TAGS.get(f["style"], []) if b not in tags]
    if f["dive"] and f["dive"].get("site"):
        t = _tag(f["dive"]["site"])
        if t:
            tags.insert(2, t)
    if platform == "shorts":
        tags = ["shorts"] + tags
    return ["#" + t for t in tags[:n]]


def make(project, prop, platform="reels", lang="sv"):
    """{"title", "text", "hashtags", "full"} – full = färdig att klistra in."""
    f = facts(project, prop)
    en = lang == "en"
    main = f["subjects"][0] if f["subjects"] else ""
    emo = next((EMOJI[k] for k in EMOJI if k in main), "🌊" if f["underwater"] else "✨")
    name = main.capitalize() if main else ""
    if en and main:
        name = SV_EN.get(main, main).capitalize()
    # krok (första raden syns i flödet)
    if f["whats"] and not en:
        hook = f"{f['whats'][0].rstrip('.')} {emo}"
    elif name:
        hook = (f"{name} up close {emo}" if en else f"{name} på nära håll {emo}")
    else:
        hook = ("Into the blue 🌊" if en else "Ner i det blå 🌊") if f["underwater"] else ("Moments from the trip ✨" if en else "Stunder från resan ✨")
    lines = [hook]
    if len(f["whats"]) > 1 and not en and platform not in ("tiktok",):
        lines.append(" ".join(w.rstrip(".") + "." for w in f["whats"][1:3]))
    d = f["dive"]
    if d and platform != "tiktok":
        parts = []
        if d.get("site"):
            parts.append(f"📍 {d['site']}")
        if d.get("depth"):
            parts.append(f"{d['depth']:.0f} m")
        if d.get("temp") is not None:
            parts.append(f"{d['temp']:.0f} °C")
        if parts:
            lines.append(" · ".join(parts))
    tags = _hashtags(f, platform, lang)
    title = ""
    if platform in ("youtube", "shorts"):
        base = name or ("Underwater" if en else "Under ytan") if f["underwater"] else (f["title"] or "Resan")
        when = time.strftime("%Y", time.localtime(f["when"])) if f["when"] else ""
        title = f"{base} – {('dive' if en else 'dyk') if f['underwater'] else ('trip' if en else 'resa')} {when}".strip()
        if platform == "shorts":
            title += " #shorts"
        title = title[:95]
    text = "\n".join(lines)
    if platform in ("youtube", "facebook") and f["story"] and not en:
        text += "\n\n" + f["story"]
    full = (title + "\n\n" if title else "") + text + "\n\n" + " ".join(tags)
    credit = (prop.get("music_credit") or "").strip()
    if credit:  # CC BY kräver att upphovspersonen nämns – i filmen eller i inlägget
        full += "\n\n" + credit
    return {"title": title, "text": text, "hashtags": tags, "full": full.strip()[:LIMITS.get(platform, (0, 2200))[1]]}
