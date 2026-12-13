"""usage: package.py out dist [slug ...]
Zip each dataset as bb-<slug>-<random6>.zip (CSV files + README.md); names are kept stable once created."""
import os, sys, json, secrets, zipfile
OUT, DIST = sys.argv[1], sys.argv[2]; os.makedirs(DIST, exist_ok=True)
DIRS = dict(rain="weather", air="air", ipl="ipl", crop="crop", spend="spend", roads="roads", rail="rail", power="power", food="food", movies="movies", bus="bus", books="books")
names_f = f"{DIST}/names.json"
names = json.load(open(names_f)) if os.path.exists(names_f) else {}
ONLY = set(sys.argv[3:])  # optional: only these slugs
for slug, d in DIRS.items():
    if ONLY and slug not in ONLY: continue
    names.setdefault(slug, f"bb-{slug}-{secrets.token_hex(3)}.zip")
    z = f"{DIST}/{names[slug]}"
    with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for f in ["README.md"] + sorted(x for x in os.listdir(f"{OUT}/{d}") if x.endswith(".csv")):
            zf.write(f"{OUT}/{d}/{f}", f"{names[slug][:-4]}/{f}")
    print(f"{slug:7s} {names[slug]:28s} {os.path.getsize(z) / 1e6:6.2f} MB")
json.dump(names, open(names_f, "w"), indent=1)
