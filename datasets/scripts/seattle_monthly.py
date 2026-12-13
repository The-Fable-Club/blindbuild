"""Monthly checkouts (Jan 2024 on) for the top children's/teen titles. usage: seattle_monthly.py top.json out.csv"""
import sys, json, time, urllib.parse, urllib.request
import pandas as pd

S = "https://data.seattle.gov/resource/tmmm-ytt6.json?"
import os
if not os.path.exists(sys.argv[1]):  # top 3,000 children's/teen title+format pairs by checkouts since 2024
    W = ("checkoutyear>=2024 AND (subjects like '%Juvenile%' OR subjects like '%Young Adult%') "
         "AND materialtype in ('BOOK','EBOOK','AUDIOBOOK','Ebook','Audiobook')")
    url = S + urllib.parse.urlencode({"$select": "title,creator,materialtype,sum(checkouts) as total", "$where": W,
                                      "$group": "title,creator,materialtype", "$order": "total DESC", "$limit": 3000})
    open(sys.argv[1], "wb").write(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "dataset-builder/1.0"}), timeout=120).read())
top = pd.DataFrame(json.load(open(sys.argv[1])))
q = lambda s: "'" + str(s).replace("'", "''") + "'"
out = []
titles = top.title.unique().tolist()
for i in range(0, len(titles), 60):
    batch = titles[i:i + 60]
    where = (f"checkoutyear>=2024 AND materialtype in ('BOOK','EBOOK','AUDIOBOOK','Ebook','Audiobook') "
             f"AND title in ({','.join(q(t) for t in batch)})")
    url = S + urllib.parse.urlencode({"$where": where, "$limit": 50000,
        "$select": "usageclass,checkouttype,materialtype,checkoutyear,checkoutmonth,checkouts,title,isbn,creator,subjects,publisher,publicationyear"})
    for k in range(5):
        try:
            rows = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "dataset-builder/1.0"}), timeout=60))
            break
        except Exception as e:
            print("retry", i, e, flush=True); time.sleep(3 * (k + 1))
    out += rows
    print(i, len(rows), flush=True)
d = pd.DataFrame(out)
key = set(zip(top.title, top.creator.fillna(""), top.materialtype))
d = d[[(t, c, m) in key for t, c, m in zip(d.title, d.creator.fillna(""), d.materialtype)]]
d.to_csv(sys.argv[2], index=False)
print(d.shape)
