"""Movies: our curated 227 films matched to IMDb, with Wikipedia plots; plus every IMDb film with >= 1,000 votes.

usage: python3 -I real_movies.py <imdb dir> <cat_match2.csv> <wiki_plots.csv> <out>
imdb dir holds title.basics/title.ratings/title.akas/title.crew/name.basics .tsv.gz (datasets.imdbws.com)
plus basics_subset.parquet (movies with >= 1,000 votes, basics joined to ratings).
"""
import sys, pandas as pd

imdb, catm, plots, out = sys.argv[1:5]
MANUAL = {"Panchathanthiram": "tt0385928"}  # IMDb spells it Panchatanthiram

cat = pd.read_csv(catm)
cat["tconst"] = cat.apply(lambda r: MANUAL.get(r.title, r.tconst), axis=1)
ids = set(cat.tconst)

b = pd.read_parquet(f"{imdb}/basics_subset.parquet")
b["startYear"] = pd.to_numeric(b.startYear, errors="coerce").astype("Int64")
b["runtimeMinutes"] = pd.to_numeric(b.runtimeMinutes, errors="coerce").astype("Int64")

# films missing from the >=1000-vote subset (fewer votes): pull from the full files
miss = ids - set(b.tconst)
if miss:
    extra = pd.concat(c[c.tconst.isin(miss)] for c in pd.read_csv(f"{imdb}/title.basics.tsv.gz", sep="\t", chunksize=1_000_000, na_values="\\N", dtype=str, quoting=3))
    rt = pd.read_csv(f"{imdb}/title.ratings.tsv.gz", sep="\t", dtype={"tconst": str})
    extra = extra.merge(rt, on="tconst", how="left")
    extra["startYear"] = pd.to_numeric(extra.startYear).astype("Int64")
    extra["runtimeMinutes"] = pd.to_numeric(extra.runtimeMinutes).astype("Int64")
    b = pd.concat([b, extra[b.columns]])

# directors for every film we output
crew = pd.concat(c[c.tconst.isin(set(b.tconst))] for c in pd.read_csv(f"{imdb}/title.crew.tsv.gz", sep="\t", chunksize=1_000_000, usecols=["tconst", "directors"], na_values="\\N"))
nids = {x for d in crew.directors.dropna() for x in d.split(",")}
names = pd.concat(c[c.nconst.isin(nids)] for c in pd.read_csv(f"{imdb}/name.basics.tsv.gz", sep="\t", chunksize=1_000_000, usecols=["nconst", "primaryName"], quoting=3))
nm = dict(zip(names.nconst, names.primaryName))
crew["directors"] = crew.directors.map(lambda d: "; ".join(nm.get(x, "") for x in d.split(",")) if isinstance(d, str) else None)
b = b.merge(crew, on="tconst", how="left")

# released in India (has an Indian-region title on IMDb)
inr = set()
for c in pd.read_csv(f"{imdb}/title.akas.tsv.gz", sep="\t", chunksize=2_000_000, usecols=["titleId", "region"], dtype=str, quoting=3):
    inr |= set(c.titleId[c.region == "IN"])

def tidy(df):
    return pd.DataFrame({
        "imdb_id": df.tconst, "title": df.primaryTitle, "original_title": df.originalTitle,
        "year": df.startYear, "runtime_min": df.runtimeMinutes,
        "genres": df.genres.str.replace(",", "; "), "directors": df.directors,
        "imdb_rating": df.averageRating, "imdb_votes": df.numVotes.astype("Int64"),
    })

# 1. our curated list
p = pd.read_csv(plots).fillna("")
c = cat.merge(b, on="tconst", how="left")
cur = tidy(c)
cur.insert(0, "movie_id", [f"M{i+1:03d}" for i in range(len(cur))])
cur["title"] = c.title  # keep the familiar English/Indian title we listed
cur.insert(5, "language", c.language)
pk = {(t, int(y)): (w, pl) for t, y, w, pl in zip(p.title, p.year, p.wikipedia_title, p["plot"])}
keys = list(zip(c.title, c.year.astype(int)))
cur["wikipedia_title"] = [pk.get(k, ("", ""))[0] or pd.NA for k in keys]
cur["plot"] = [pk.get(k, ("", ""))[1] or pd.NA for k in keys]
cur.to_csv(f"{out}/movies.csv", index=False)
print("curated", cur.shape, "with plot:", cur.plot.notna().sum())

# 2. every film with >= 1,000 IMDb votes
allm = tidy(b[b.numVotes >= 1000]).sort_values("imdb_votes", ascending=False)
allm["released_in_india"] = allm.imdb_id.isin(inr)
allm["in_curated_list"] = allm.imdb_id.isin(ids)
allm.to_csv(f"{out}/imdb_movies_1000_votes.csv", index=False)
print("all", allm.shape, allm.released_in_india.sum(), "with an Indian release title")
