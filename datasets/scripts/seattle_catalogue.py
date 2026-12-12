"""Seattle checkouts (Jan 2024 on) for each English book in our catalogue, exact title match.
usage: seattle_catalogue.py books.csv out.csv"""
import sys, json, re, time, urllib.parse, urllib.request
import pandas as pd

S = "https://data.seattle.gov/resource/tmmm-ytt6.json?"
ALIAS = {"Harry Potter and the Philosopher's Stone": ["Harry Potter and the Sorcerer's Stone"],
         "Percy Jackson and the Lightning Thief": ["The Lightning Thief"]}
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower().replace("&", "and"))

def core(title):
    t = title.split(" / ")[0]
    t = re.sub(r"\s*:?\s*\((unabridged|abridged)\)\s*$", "", t, flags=re.I)
    return t.strip(" :.")

def fetch(prefix, last):
    where = (f"checkoutyear>=2024 AND starts_with(upper(title), upper('{prefix.replace(chr(39), chr(39)*2)}')) "
             f"AND materialtype in ('BOOK','EBOOK','AUDIOBOOK','Ebook','Audiobook')")
    url = S + urllib.parse.urlencode({"$select": "title,creator,materialtype,sum(checkouts) as c", "$where": where,
                                      "$group": "title,creator,materialtype", "$limit": 5000})
    for k in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "dataset-builder/1.0"}), timeout=60))
        except Exception:
            time.sleep(3 * (k + 1))
    return []

b = pd.read_csv(sys.argv[1])
rows = []
for r in b[b.language == "English"].itertuples():
    variants = [r.title] + ALIAS.get(r.title, [])
    if ":" in r.title:
        variants += [r.title.split(":", 1)[1].strip()]
    last = norm(r.author.split(",")[0].split(" and ")[0].split()[-1])
    d = {}
    seen = set()
    for v in variants:
        for x in fetch(re.split(r"[^A-Za-z0-9 ]", v)[0][:12].strip(), last):
            key = (x["title"], x.get("creator"), x["materialtype"])
            if key in seen or norm(v) not in (norm(core(x["title"])), norm(re.split(r" ?: |, or,", core(x["title"]))[0])):
                continue
            if last not in norm(x.get("creator", "") + x["title"]):
                continue
            seen.add(key)
            m = x["materialtype"].upper()
            d[m] = d.get(m, 0) + int(x["c"])
    rows.append({"book_id": r.book_id, "seattle_book": d.get("BOOK", 0), "seattle_ebook": d.get("EBOOK", 0),
                 "seattle_audiobook": d.get("AUDIOBOOK", 0)})
    print(r.title, "|", d, flush=True)
pd.DataFrame(rows).to_csv(sys.argv[2], index=False)
