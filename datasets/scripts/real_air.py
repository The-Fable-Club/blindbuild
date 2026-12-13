"""REAL measured air quality: CPCB / TNPCB continuous monitoring stations in Chennai (via Kaggle
abhisheksjha/time-series-air-quality-data-of-india-2010-2023, CC BY-NC-SA 4.0), plus the modelled
Open-Meteo/CAMS series for 2023-2025 (CC BY 4.0) already built by openmeteo.py."""
import os, sys, shutil
import pandas as pd
raw, modelled_dir, out = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True)
info = pd.read_csv(f"{raw}/stations_info.csv")
CH = ["TN001", "TN002", "TN003", "TN004", "TN006", "TN008", "TN009", "TN010", "TN015"]
ren = {"PM2.5 (ug/m3)": "pm2_5", "PM10 (ug/m3)": "pm10", "NO2 (ug/m3)": "no2", "NOx (ppb)": "nox_ppb", "SO2 (ug/m3)": "so2", "CO (mg/m3)": "co_mg_m3",
       "Ozone (ug/m3)": "ozone", "NH3 (ug/m3)": "nh3", "Benzene (ug/m3)": "benzene", "Temp (degree C)": "temp_c", "RH (%)": "humidity_pct",
       "WS (m/s)": "wind_speed_m_s", "WD (degree)": "wind_dir_deg", "RF (mm)": "rain_mm"}
hourly, daily = [], []
for s in CH:
    d = pd.read_csv(f"{raw}/{s}.csv")
    d["datetime"] = pd.to_datetime(d["From Date"])
    d = d[["datetime"] + [c for c in ren if c in d.columns]].rename(columns=ren)
    d.insert(0, "station_id", s)
    for c in ren.values():
        if c not in d.columns: d[c] = pd.NA
    d = d[["station_id", "datetime"] + list(ren.values())]
    num = list(ren.values())
    dd = d.set_index("datetime")[num].apply(pd.to_numeric, errors="coerce").resample("D").mean().round(2)
    dd = dd[dd[["pm2_5", "pm10", "no2"]].notna().any(axis=1)].reset_index(); dd.insert(0, "station_id", s); daily.append(dd)
    hourly.append(d[d.datetime >= "2019-01-01"])
H = pd.concat(hourly).sort_values(["station_id", "datetime"])
H = H[H[["pm2_5", "pm10", "no2", "so2", "co_mg_m3", "ozone"]].notna().any(axis=1)]
D = pd.concat(daily).rename(columns={"datetime": "date"})
H.to_csv(f"{out}/chennai_stations_hourly.csv", index=False, date_format="%Y-%m-%d %H:%M")
D.to_csv(f"{out}/chennai_stations_daily.csv", index=False, date_format="%Y-%m-%d")
st = info[info.file_name.isin(CH)].rename(columns={"file_name": "station_id", "station_location": "station_name"})[["station_id", "station_name", "city", "agency", "start_year"]].assign(station_name=lambda x: x.station_name.str.strip())
cov = H.groupby("station_id").datetime.agg(hourly_from="min", hourly_to="max").reset_index()
st.merge(cov, on="station_id").to_csv(f"{out}/stations.csv", index=False, date_format="%Y-%m-%d")
shutil.copy(f"{modelled_dir}/air_quality_hourly.csv", f"{out}/modelled_6_cities_2023_2025.csv")
shutil.copy(f"{modelled_dir}/cities.csv", f"{out}/modelled_cities.csv")
print(len(H), "hourly rows", len(D), "daily rows", H.datetime.min(), H.datetime.max())
