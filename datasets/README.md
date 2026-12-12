# Blind Build datasets

The 12 datasets teams download after their spin. The finished zips live in
`public/datasets/` and the site serves them at `/datasets/<file>.zip`. A link is
shown only to the team holding that brief, and the random suffix on each file name
stops anyone guessing it. `names.json` maps each dataset to its zip name, and
`scripts/make-combos.mjs` uses the same names.

Eleven of the twelve are real data. Only `spend` is synthetic, because no real
bank statements are public.

| Key | Dataset | Source (licence) |
|---|---|---|
| rain | Chennai rainfall & weather | Open-Meteo historical weather, ERA5 (CC BY 4.0) |
| air | Air quality | CPCB monitoring stations in Chennai, via Kaggle (CC BY-NC-SA 4.0), plus Open-Meteo / CAMS modelled data for 6 cities (CC BY 4.0) |
| ipl | IPL ball-by-ball 2008–2026 | Cricsheet (ODC-By 1.0) |
| crop | Mandi prices | Agmarknet via data.gov.in, Kaggle mirror (GODL-India) |
| roads | Road accidents | MoRTH *Road Accidents in India* tables (GODL-India / CC0 mirrors) + UK DfT STATS19 2024 (OGL v3) |
| rail | Chennai train delays | Live running records, Kaggle yadavsaurabh5517 (GPL-3.0); stations rxydenxd (MIT); rain Open-Meteo |
| power | Smart-meter readings | CEEW Mathura homes 2020 (CC0 mirror of Harvard Dataverse) + Building Data Genome 2 shops & restaurants (CC BY-SA 4.0) |
| food | Indian food nutrition | IFCT 2017 by ICMR-NIN (npm @ifct2017, MIT) + Indian Nutrient Databank dishes (CC BY-SA 4.0) |
| movies | Movies, ratings & plots | IMDb non-commercial datasets + Wikipedia plots (CC BY-SA 4.0); film list curated by us |
| bus | Chennai transit network | ChennaiGTFS v0.2.0 (ODbL) + CMRL ridership, Kaggle (CC BY-SA 4.0) |
| books | Books & borrowing | Our curated catalogue (CC BY 4.0) + Seattle Public Library checkouts (City of Seattle open data) |
| spend | Bank-statement transactions | **Synthetic** (CC BY 4.0) |

Each zip holds the CSV files and a `README.md` that explains every column, the
source and licence, and the known gaps. Nothing in it suggests what to build.

## Rebuilding

You need Python 3.12+ with pandas and pyarrow. Raw downloads go in their own
folders (Kaggle needs an API token; IMDb, Open-Meteo, Wikipedia, Seattle Open Data
and GitHub do not). Each script's docstring names its exact source files.

```bash
python3 scripts/openmeteo.py out                        # out/weather (+ modelled air)
python3 scripts/ipl.py raw/ipl out/ipl                  # cricsheet ipl_csv2.zip unzipped
python3 scripts/real_crop.py raw/crop out/crop
python3 scripts/real_air.py raw/air keep/air_modelled out/air
python3 scripts/real_power.py raw/power raw/bdg2 out/power
python3 scripts/real_food.py raw/food out/food
python3 scripts/real_bus.py raw/gtfs raw/cmrl out/bus
python3 scripts/real_roads_uk.py raw/uk raw/uk/stats19/data-raw/stats19_schema.csv out/roads
python3 scripts/real_roads_india.py raw/india_roads out/roads
python3 scripts/real_rail.py raw/rail/f raw/rail raw/rail/chennai_weather.json out/rail
python3 scripts/seattle_monthly.py raw/seattle/top.json raw/seattle/monthly.csv
python3 scripts/seattle_catalogue.py scripts/books_catalogue.csv raw/seattle/catalogue_checkouts.csv
python3 scripts/real_books.py scripts/books_catalogue.csv raw/seattle/monthly.csv raw/seattle/catalogue_checkouts.csv out/books
python3 scripts/match_movies.py raw/movies scripts/movies_catalogue.txt raw/movies/cat_match.csv
python3 scripts/wiki_plots.py raw/movies/cat_match.csv raw/movies/wiki_plots.csv
python3 scripts/real_movies.py raw/movies raw/movies/cat_match.csv raw/movies/wiki_plots.csv out/movies
python3 scripts/spend.py out/spend
python3 scripts/readme.py out                           # writes each README.md from the data
cp names.json dist/ && python3 scripts/package.py out dist   # keeps the same zip names
cp dist/*.zip ../public/datasets/
```

If you change a dataset, keep its zip name, so the links already in the database
keep working. If you do rename one, rerun `node scripts/make-combos.mjs` and load
the briefs again.
