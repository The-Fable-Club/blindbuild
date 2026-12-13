"""REAL household electricity data: CEEW smart meters in Mathura and Bareilly, Uttar Pradesh (3-minute readings,
May 2019 - Oct 2021), via Kaggle jehanbhathena/smart-meter-data-mathura-and-bareilly (CC0; original Harvard
Dataverse doi:10.7910/DVN/GOCHJH). Uses the four raw 'CEEW - Smart meter data <city> <year>.csv' files
(not the 'SM Cleaned' ones, which fill gaps with zeros) and rolls them up to hours.

usage: python3 -I real_power.py <raw dir> <out>
"""
import os, sys, glob
import pandas as pd

raw, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
CITY = {"MH": "Mathura", "BR": "Bareilly"}
parts = []
for f in sorted(glob.glob(f"{raw}/CEEW - Smart meter data * 20*.csv")):
    d = pd.read_csv(f)
    d.columns = ["ts", "kwh", "volt", "amp", "hz", "meter_id"]
    d["ts"] = pd.to_datetime(d.ts)
    d = d.drop_duplicates(["meter_id", "ts"])
    d["hour"] = d.ts.dt.floor("h")
    d["supply"] = d.volt > 50   # voltage present = mains power available
    d["v_on"] = d.volt.where(d.supply)
    g = d.groupby(["meter_id", "hour"])
    H = pd.DataFrame({"kwh": g.kwh.sum().round(3), "avg_voltage": g.v_on.mean().round(1),
                      "minutes_with_power": (g.supply.sum() * 3).astype(int), "readings": g.size()}).reset_index()
    parts.append(H)
    print(os.path.basename(f), len(d), "readings ->", len(H), "hours,", H.meter_id.nunique(), "homes")
H = pd.concat(parts).rename(columns={"hour": "datetime"})
H = H.groupby(["meter_id", "datetime"], as_index=False).agg(  # an hour split across two files (year end)
    kwh=("kwh", "sum"), avg_voltage=("avg_voltage", "mean"), minutes_with_power=("minutes_with_power", "sum"), readings=("readings", "sum"))
H["avg_voltage"] = H.avg_voltage.round(1)
H = H.sort_values(["meter_id", "datetime"])
H.to_csv(f"{out}/homes_hourly_2019_2021.csv", index=False, date_format="%Y-%m-%d %H:%M")

m = H.groupby("meter_id").agg(first_reading=("datetime", "min"), last_reading=("datetime", "max"), hours=("kwh", "size"),
                              total_kwh=("kwh", "sum"), cut=("minutes_with_power", "sum"), rd=("readings", "sum")).reset_index()
m["total_kwh"] = m.total_kwh.round(1)
cut = H[H.minutes_with_power < H.readings * 3].groupby("meter_id").size()
m["hours_with_a_cut"] = m.meter_id.map(cut).fillna(0).astype(int)
m = m.drop(columns=["cut", "rd"])
m.insert(1, "city", m.meter_id.str[:2].map(CITY))
m.insert(2, "state", "Uttar Pradesh")
m.to_csv(f"{out}/homes_meters.csv", index=False, date_format="%Y-%m-%d")
print(len(H), "home-hours,", H.meter_id.nunique(), "homes;", m.city.value_counts().to_dict())
