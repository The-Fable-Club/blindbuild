# Blind Build datasets

The 12 datasets teams download after their spin. The finished zips live in
`public/datasets/` and the site serves them at `/datasets/<file>.zip`. A link is
shown only to the team holding that brief, and the random suffix on each file name
stops anyone guessing it. `names.json` maps each dataset to its zip name, and
`scripts/make-combos.mjs` uses the same names.

| Key | Dataset | Source |
|---|---|---|
| rain | Chennai rainfall & weather | **Real**: Open-Meteo historical weather (CC BY 4.0) |
| air | Air quality, 6 cities | **Real**: Open-Meteo air quality / CAMS (CC BY 4.0) |
| ipl | IPL ball-by-ball 2008–2026 | **Real**: Cricsheet (ODC-By 1.0) |
| food | Indian food nutrition | Curated from public references, plus synthetic logs |
| movies | Movies, ratings & reviews | Real film list, plus synthetic viewers, ratings and reviews |
| books | Library catalogue & loans | Real book list, plus synthetic members and loans |
| crop | Mandi prices | Synthetic (Agmarknet layout) |
| spend | Bank-statement transactions | Synthetic |
| roads | Chennai road accidents | Synthetic (real place names) |
| rail | Chennai train delays | Synthetic (real stations, real rainfall) |
| power | Smart-meter readings | Synthetic |
| bus | Chennai bus network | Synthetic (real localities, real rainfall) |

Each zip holds the CSV files and a `README.md` that explains every column, the
source and licence, and what is synthetic. Nothing in it suggests what to build.

## Rebuilding

You need Python 3.12+ with numpy and pandas. Everything is seeded, so a rebuild
gives the same data, with two exceptions: the Open-Meteo pull, and Cricsheet's
latest matches. Run from this folder:

```bash
python3 scripts/openmeteo.py out                      # -> out/weather, out/air (needs network)
# IPL: download https://cricsheet.org/downloads/ipl_csv2.zip and unzip it to raw/ipl
python3 scripts/ipl.py raw/ipl out/ipl
python3 scripts/crop.py out/crop
python3 scripts/spend.py out/spend
python3 scripts/roads.py out/roads
python3 scripts/rail.py out/rail out/weather/chennai_daily.csv
python3 scripts/power.py out/power
python3 scripts/food.py out/food
python3 scripts/movies.py scripts/movies_catalogue.txt out/movies
python3 scripts/bus.py out/weather/chennai_daily.csv out/bus
python3 scripts/books.py scripts/books_catalogue.txt out/books
python3 scripts/readme.py out                         # writes each README.md from the data
cp names.json dist/ && python3 scripts/package.py out dist   # keeps the same zip names
cp dist/*.zip ../public/datasets/
```

If you change a dataset, keep its zip name, so the links already in the database
keep working. If you do rename one, rerun `node scripts/make-combos.mjs` and load
the briefs again.
