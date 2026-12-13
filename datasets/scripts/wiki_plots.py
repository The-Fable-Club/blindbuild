"""Fetch Wikipedia plot sections for catalogue films (slow, polite).
usage: wiki_plots.py cat_match.csv out.csv   (re-run: keeps rows already filled in out.csv)"""
import sys, os, json, re, time, urllib.parse, urllib.request
import pandas as pd

UA = {"User-Agent": "dataset-builder/1.0 (educational use)"}
API = "https://en.wikipedia.org/w/api.php?"
HEAD = re.compile(r"^==+ *(Plot|Synopsis|Story|Storyline|Plot summary|Premise|Summary) *==+ *$", re.M)

def get(params):
    for i in range(6):
        try:
            req = urllib.request.Request(API + urllib.parse.urlencode({**params, "format": "json", "maxlag": 5}), headers=UA)
            return json.loads(urllib.request.urlopen(req, timeout=30).read())
        except Exception:
            time.sleep(10 * (i + 1))
    return {}

def page_text(title):
    q = get({"action": "query", "prop": "extracts", "explaintext": 1, "titles": title, "redirects": 1})
    p = next(iter(q.get("query", {}).get("pages", {}).values()), {})
    return p.get("title"), p.get("extract", "") or ""

def plot_of(text):
    m = HEAD.search(text)
    if not m:
        return ""
    rest = text[m.end():]
    n = re.search(r"^== [^=].*==\s*$", rest, re.M)
    body = rest[:n.start()] if n else rest
    body = re.sub(r"^==+.*==+\s*$", "", body, flags=re.M)
    return re.sub(r"\s*\n\s*", "\n", body).strip()

def ok(text, year):
    intro = text[:1500].lower()
    return str(year) in intro and "film" in intro

cat = pd.read_csv(sys.argv[1])
prev = pd.read_csv(sys.argv[2]).fillna("") if os.path.exists(sys.argv[2]) else None
rows = []
for r in cat.itertuples():
    if prev is not None:
        old = prev[(prev.title == r.title) & (prev.year == r.year)]
        if len(old) and len(old["plot"].iloc[0]) > 200:
            rows.append(old.iloc[0].to_dict()); continue
    page, plot = "", ""
    cands = [f"{r.title} ({r.year} film)", f"{r.title} (film)", r.title]
    if r.language not in ("English",):
        cands.insert(1, f"{r.title} ({r.year} {r.language} film)")
    for c in cands:
        t, text = page_text(c); time.sleep(1.5)
        if t and ok(text, r.year):
            page, plot = t, plot_of(text)
            if plot: break
    if not plot:
        hits = get({"action": "query", "list": "search", "srsearch": f'"{r.title}" {r.year} film', "srlimit": 5}).get("query", {}).get("search", [])
        time.sleep(1.5)
        for h in hits:
            if "soundtrack" in h["title"].lower() or "song" in h["title"].lower():
                continue
            t, text = page_text(h["title"]); time.sleep(1.5)
            if t and ok(text, r.year) and plot_of(text):
                page, plot = t, plot_of(text); break
    rows.append({"title": r.title, "year": r.year, "wikipedia_title": page, "plot": plot})
    print(r.title, "|", page, "|", len(plot), flush=True)
pd.DataFrame(rows).to_csv(sys.argv[2], index=False)
