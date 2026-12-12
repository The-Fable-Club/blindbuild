"""REAL mandi prices (Agmarknet via data.gov.in, GODL-India), from Kaggle khandelwalmanas/daily-commodity-prices-india.
Chennai-region markets (Chengalpattu, Kancheepuram, Thiruvallur districts) + 6 large benchmark markets."""
import os, sys
import pandas as pd
raw, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
d = pd.concat([pd.read_parquet(f"{raw}/{y}.bin") for y in (2023, 2024, 2025, 2026)])
d.columns = [c.lower() for c in d.columns]
d = d.rename(columns={"arrival_date": "date", "min_price": "min_price_rs_per_quintal", "max_price": "max_price_rs_per_quintal", "modal_price": "modal_price_rs_per_quintal"})
# the source lists some markets twice ("X" and "X APMC"); treat them as one market
d["market"] = d.market.str.replace(r"\s+APMC$", "", regex=True).str.replace(r"\s+\)", ")", regex=True).str.strip()
d = d.drop_duplicates(["date", "state", "district", "market", "commodity", "variety", "grade"])
cols = ["date", "state", "district", "market", "commodity", "variety", "grade", "min_price_rs_per_quintal", "max_price_rs_per_quintal", "modal_price_rs_per_quintal", "commodity_code"]
ch = d[(d.state == "Tamil Nadu") & d.district.isin(["Chengalpattu", "Kancheepuram", "Thiruvellore"])][cols].sort_values(["date", "market", "commodity"])
bench_m = ["Azadpur", "Binny Mill (F&V), Bangalore", "Bowenpally", "Kolar", "Lasalgaon", "Madanapalli"]
top = ch.commodity.value_counts().index[:25]
bm = d[d.market.isin(bench_m) & d.commodity.isin(top)][cols].sort_values(["date", "market", "commodity"])
ch.to_csv(f"{out}/mandi_prices_chennai_region.csv", index=False)
bm.to_csv(f"{out}/mandi_prices_big_markets.csv", index=False)
mk = pd.concat([ch, bm]).groupby(["state", "district", "market"]).agg(first_date=("date", "min"), last_date=("date", "max"), rows=("date", "size"), commodities=("commodity", "nunique")).reset_index()
mk["type"] = mk.market.str.contains("Uzhavar Sandhai").map({True: "Uzhavar Sandhai (farmers' market)", False: "Regulated wholesale market"})
mk.to_csv(f"{out}/markets.csv", index=False)
print(len(ch), len(bm), len(mk), ch.date.min(), ch.date.max())
