"""Books: our real catalogue + Seattle Public Library checkouts (City of Seattle Open Data, 'Checkouts by Title').

usage: python3 -I real_books.py <books.csv (our catalogue)> <seattle monthly.csv> <catalogue_checkouts.csv> <out>
Seattle data fetched with seattle_monthly.py / seattle_catalogue.py (SoQL queries on data.seattle.gov tmmm-ytt6).
"""
import sys, re, pandas as pd

books, monthly, catck, out = sys.argv[1:5]

# 1. our catalogue: real titles/authors/years; drop invented library fields
b = pd.read_csv(books).drop(columns=["copies", "shelf", "added_on"])
ck = pd.read_csv(catck)
b = b.merge(ck, on="book_id", how="left")
b["first_published"] = b.first_published.astype("Int64")
for c in ("seattle_book", "seattle_ebook", "seattle_audiobook"):
    b = b.rename(columns={c: c.replace("seattle_", "seattle_checkouts_") + "_2024_2026"})
b.to_csv(f"{out}/catalogue.csv", index=False)
print("catalogue", b.shape)

# 2. Seattle children's & teen titles, monthly checkouts
m = pd.read_csv(monthly, dtype=str)
m["checkouts"] = m.checkouts.astype(int)
fmt = {"BOOK": "Book", "EBOOK": "eBook", "AUDIOBOOK": "Audiobook"}
m["format"] = m.materialtype.str.upper().map(fmt)
m["month"] = m.checkoutyear + "-" + m.checkoutmonth.str.zfill(2)

def clean_title(t):
    t = t.split(" / ")[0]
    t = re.sub(r"\s*:?\s*\((unabridged|abridged)\)\s*$", "", t, flags=re.I)
    t = re.sub(r"\s+:\s+", ": ", t)
    return t.strip(" :.")

m["title"] = m.title.map(clean_title)
m["author"] = m.creator
m["subjects"] = m.subjects
m["publication_year"] = m.publicationyear.str.extract(r"(\d{4})")[0]
m["isbn"] = m.isbn.str.split(",").str[0].str.strip()
m["audience"] = m.subjects.fillna("").map(lambda s: "Teen" if re.search(r"young adult|teen", s, re.I) else "Children")
keep = ["month", "title", "author", "format", "audience", "checkouts", "subjects", "publisher", "publication_year", "isbn"]
m = (m[keep].groupby(["month", "title", "author", "format"], dropna=False, as_index=False)
     .agg({"audience": "first", "checkouts": "sum", "subjects": "first", "publisher": "first",
           "publication_year": "first", "isbn": "first"}))
m = m.sort_values(["month", "checkouts"], ascending=[True, False])
ids = m[["title", "author", "format"]].drop_duplicates().reset_index(drop=True)
ids["title_id"] = [f"SPL{i+1:04d}" for i in range(len(ids))]
m = m.merge(ids, on=["title", "author", "format"])
t = (m.groupby("title_id", as_index=False)
     .agg(title=("title", "first"), author=("author", "first"), format=("format", "first"),
          audience=("audience", "first"), subjects=("subjects", "first"), publisher=("publisher", "first"),
          publication_year=("publication_year", "first"), isbn=("isbn", "first"),
          total_checkouts=("checkouts", "sum"), months_listed=("month", "nunique"))
     .sort_values("total_checkouts", ascending=False))
t.to_csv(f"{out}/seattle_titles.csv", index=False)
m[["month", "title_id", "checkouts"]].to_csv(f"{out}/seattle_checkouts_monthly.csv", index=False)
print("titles", t.shape)
print("seattle monthly", m.shape, m.month.min(), m.month.max(), m.title.nunique(), "titles")
print(m.groupby("format").checkouts.sum().to_dict(), m.audience.value_counts().to_dict())
