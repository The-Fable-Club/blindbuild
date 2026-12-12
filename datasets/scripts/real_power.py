"""REAL electricity data.
1) Homes: CEEW smart meters in Mathura, Uttar Pradesh (3-minute readings, 2020), via Kaggle
   jehanbhathena/smart-meter-data-mathura-and-bareilly (CC0; original Harvard Dataverse doi:10.7910/DVN/GOCHJH).
2) Shops/restaurants: Building Data Genome Project 2 (CC BY 4.0 / Kaggle CC BY-SA 4.0), food-service and
   retail buildings, hourly 2016-2017, with each site's weather."""
import os, sys
import pandas as pd
ceew, bdg, out = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True)
d = pd.read_csv(f"{ceew}/CEEW - Smart meter data Mathura 2020.csv")
d.columns = ["ts", "kwh", "volt", "amp", "hz", "meter_id"]
d["ts"] = pd.to_datetime(d.ts); d["hour"] = d.ts.dt.floor("h")
d["supply"] = d.volt > 50   # voltage present = mains power available
g = d.groupby(["meter_id", "hour"])
H = pd.DataFrame({"kwh": g.kwh.sum().round(3), "avg_voltage": g.volt.apply(lambda v: v[v > 50].mean()).round(1),
                  "max_current_amp": g.amp.max().round(2), "minutes_with_power": (g.supply.sum() * 3).astype(int),
                  "readings": g.size()}).reset_index().rename(columns={"hour": "datetime"})
H.to_csv(f"{out}/homes_mathura_hourly_2020.csv", index=False, date_format="%Y-%m-%d %H:%M")
m = H.groupby("meter_id").agg(first_reading=("datetime", "min"), last_reading=("datetime", "max"), hours=("kwh", "size"), total_kwh=("kwh", "sum")).reset_index().assign(total_kwh=lambda x: x.total_kwh.round(1))
m.insert(1, "location", "Mathura, Uttar Pradesh"); m.insert(2, "type", "Urban household")
m.to_csv(f"{out}/homes_meters.csv", index=False, date_format="%Y-%m-%d")
meta = pd.read_csv(f"{bdg}/metadata.csv")
b = meta[meta.primaryspaceusage.isin(["Food sales and service", "Retail"]) & (meta.electricity == "Yes")]
e = pd.read_csv(f"{bdg}/electricity_cleaned.csv", usecols=["timestamp"] + b.building_id.tolist())
L = e.melt(id_vars="timestamp", var_name="building_id", value_name="kwh").dropna()
L = L.merge(b[["building_id", "site_id"]], on="building_id")
w = pd.read_csv(f"{bdg}/weather.csv")[["timestamp", "site_id", "airTemperature", "precipDepth1HR", "cloudCoverage"]]
L = L.merge(w, on=["timestamp", "site_id"], how="left").rename(columns={"timestamp": "datetime", "airTemperature": "outdoor_temp_c", "precipDepth1HR": "rain_mm_last_hour", "cloudCoverage": "cloud_cover_oktas"})
L = L[["building_id", "datetime", "kwh", "outdoor_temp_c", "rain_mm_last_hour", "cloud_cover_oktas"]].sort_values(["building_id", "datetime"])
L["kwh"] = L.kwh.round(2)
L.to_csv(f"{out}/shops_restaurants_hourly_2016_2017.csv", index=False)
bm = b[["building_id", "primaryspaceusage", "sub_primaryspaceusage", "sqm", "timezone", "yearbuilt", "numberoffloors"]].rename(columns={"primaryspaceusage": "use", "sub_primaryspaceusage": "sub_use", "sqm": "floor_area_m2"})
bm.to_csv(f"{out}/shops_restaurants_buildings.csv", index=False)
print(len(H), "home-hours,", H.meter_id.nunique(), "homes;", len(L), "shop-hours,", L.building_id.nunique(), "buildings")
