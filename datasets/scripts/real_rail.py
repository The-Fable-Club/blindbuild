"""Rail: real stop-by-stop running records for Chennai trains, Sep 2025 - Feb 2026.

usage: python3 -I real_rail.py <filtered per-train dir> <rail raw dir> <chennai_weather.json> <out>
Running records: Kaggle yadavsaurabh5517/indian-railways-dataset (GPL-3.0), per-train files
(trains/<no>.csv), pre-filtered to 2025-09-01+ and stops where the train halts (rail_filter.py).
Station names/zones: Kaggle mirror of rxydenxd Indian railways data (MIT). Rain: Open-Meteo archive (CC BY 4.0).
"""
import sys, glob, json, pandas as pd

fdir, raw, wx, out = sys.argv[1:5]
CHENNAI = {"MAS", "MS", "MSB", "MMCC", "TBM", "PER", "MSF", "TBMS", "VLCY"}

d = pd.concat((pd.read_csv(f, dtype=str) for f in sorted(glob.glob(f"{fdir}/*.csv"))), ignore_index=True)
START, END = "2025-09-01", "2026-02-28"
d = d[(d.date >= START) & (d.date <= END)]
d["reported"] = d.reported == "1"
d = d.dropna(subset=["seq", "station_code"])
d["seq"] = d.seq.astype(float).astype(int)

# trains: kind, origin, destination
first = d.sort_values("seq").groupby("train_no").agg(
    train_name=("train_name", "first"), train_type=("train_type", "first"),
    origin=("station_code", "first"), destination=("station_code", "last"), stops=("seq", "nunique"))
first["kind"] = ["Suburban EMU" if t == "EMU" or n.startswith(("40", "41", "42", "43")) else "Long distance"
                 for n, t in zip(first.index, first.train_type)]
ld = first[first.kind == "Long distance"]
keep_ld = ld[ld.origin.isin(CHENNAI) | ld.destination.isin(CHENNAI)].index
keep = set(keep_ld) | set(first[first.kind == "Suburban EMU"].index)
print("trains", len(first), "-> kept", len(keep), "(long distance starting/ending in Chennai + all EMUs)")
d = d[d.train_no.isin(keep)]

# The source leaves the delay blank when a reported stop was on time or early (<= 1 min late):
# compute those from the actual and scheduled timestamps (negative = early).
for kind in ("arrival", "departure"):
    ts = lambda pre: pd.to_datetime(d[f"{pre}_{kind}_date"] + " " + d[f"{pre}_{kind}"], format="%d %b %Y %H:%M", errors="coerce")
    calc = (ts("act") - ts("sch")).dt.total_seconds() / 60
    given = pd.to_numeric(d[f"delay_{kind}_min"], errors="coerce")
    both = given.notna() & calc.notna() & d.reported
    print(kind, "computed vs given: share within 1 min =", round(((calc - given).abs() <= 1)[both].mean(), 3))
    d[f"delay_{kind}_min"] = given.fillna(calc.where(calc <= 1))
# unreported stops: the source fills actual = scheduled (delay 0); blank them so they are not read as on time
for c in ("act_arrival", "act_departure", "delay_arrival_min", "delay_departure_min"):
    d.loc[~d.reported, c] = pd.NA
for c in ("delay_arrival_min", "delay_departure_min"):
    d[c] = pd.to_numeric(d[c], errors="coerce").round().astype("Int64")
d["distance_km"] = pd.to_numeric(d.distance_km, errors="coerce")

# timetable: one row per train stop (most common schedule in the period)
mode = lambda x: x.mode().iloc[0] if x.notna().any() else pd.NA
tt = (d.groupby(["train_no", "seq", "station_code"], as_index=False)
      .agg(sch_arrival=("sch_arrival", mode), sch_departure=("sch_departure", mode),
           distance_km=("distance_km", "median"), usual_platform=("platform", mode)))
tt["distance_km"] = tt.distance_km.round(1)
tt.sort_values(["train_no", "seq"]).to_csv(f"{out}/timetable.csv", index=False)
print("timetable", tt.shape)

runs = d[["date", "train_no", "seq", "station_code",
          "delay_arrival_min", "delay_departure_min", "platform", "reported"]]
runs = runs.sort_values(["date", "train_no", "seq"])
runs.to_csv(f"{out}/train_runs.csv", index=False)
print("runs", runs.shape, "reported share", round(runs.reported.mean(), 2))

t = first.loc[sorted(keep)].reset_index()
t = t.merge(d.groupby("train_no").date.nunique().rename("days_with_data").reset_index(), on="train_no")
t[["train_no", "train_name", "kind", "train_type", "origin", "destination", "stops", "days_with_data"]].to_csv(f"{out}/trains.csv", index=False)

# stations
st = pd.read_csv(f"{raw}/station_full_names.csv").rename(columns={"station_name": "station_code", "station_full_name": "station_name", "station_zone": "zone"})
ll = d.dropna(subset=["lat"]).groupby("station_code")[["lat", "lng"]].first().reset_index()
used = pd.DataFrame({"station_code": sorted(d.station_code.unique())})
used = used.merge(st[["station_code", "station_name", "zone"]], on="station_code", how="left").merge(ll, on="station_code", how="left")
used["station_name"] = used.station_name.str.title()
used.to_csv(f"{out}/stations.csv", index=False)
print("stations", used.shape, "unnamed", used.station_name.isna().sum())

# Chennai daily weather
w = json.load(open(wx))["daily"]
w = pd.DataFrame({"date": w["time"], "rain_mm": w["precipitation_sum"], "max_temp_c": w["temperature_2m_max"],
                  "max_wind_kmh": w["wind_speed_10m_max"]})
w[(w.date >= START) & (w.date <= END)].to_csv(f"{out}/chennai_weather_daily.csv", index=False)
