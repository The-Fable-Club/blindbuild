"""REAL Chennai public transport network: ChennaiGTFS v0.2.0 by Ungal Soththu (ODbL/PDDL compilation; MTC
timetables scraped from the MTC app Apr 2026; CMRL and suburban feeds from CUMTA), plus real Chennai Metro
ridership (Kaggle subhashb21022/cmrl-datasets, CC BY-SA 4.0) when available."""
import os, sys, glob, shutil
import pandas as pd
g, cmrl, out = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True)
for f in ["agency", "routes", "stops", "trips", "stop_times", "calendar", "calendar_dates", "fare_attributes", "fare_rules", "transfers", "pathways", "shapes"]:
    d = pd.read_csv(f"{g}/{f}.txt", dtype=str)
    d = d.loc[:, d.notna().any()]          # drop columns that are empty everywhere
    d.to_csv(f"{out}/{f}.csv", index=False)
r = pd.read_csv(f"{out}/routes.csv", dtype=str)
r["system"] = r.route_id.str.split("-").str[0].map({"MTC": "MTC bus", "CMRL": "Chennai Metro", "SRR": "Suburban rail"})
r.to_csv(f"{out}/routes.csv", index=False)
s = pd.read_csv(f"{out}/stops.csv", dtype=str)
s.insert(1, "system", s.stop_id.str.split("-").str[0].map({"MTC": "MTC bus", "CMRL": "Chennai Metro", "SRR": "Suburban rail"}))
s.to_csv(f"{out}/stops.csv", index=False)
if cmrl and os.path.isdir(cmrl):
    for f in ["cmrl_hourly_ridership.csv", "cmrl_stationflow_daily.csv", "cmrl_system_monthly.csv", "cmrl_station_summary.csv", "cmrl_ticket_mix.csv", "chennai_metro_stations.csv"]:
        if os.path.exists(f"{cmrl}/{f}"): shutil.copy(f"{cmrl}/{f}", f"{out}/metro_ridership_{f.replace('cmrl_', '').replace('chennai_metro_', '').replace('hourly_ridership', 'hourly')}")
    # tidy the CMRL monthly report: snake_case names, Indian-format numbers -> plain numbers
    mp = f"{out}/metro_ridership_system_monthly.csv"
    if os.path.exists(mp):
        m = pd.read_csv(mp, dtype=str)
        num = lambda c: pd.to_numeric(m[c].str.replace(",", "").str.replace("%", ""), errors="coerce")
        pd.DataFrame({"month": pd.to_datetime(m["Month"], format="%b-%y").dt.strftime("%Y-%m"),
                      "closed_loop_card_trips": num("Closed Loop (Ridership)").astype("Int64"), "closed_loop_pct": num("Closed Loop %"),
                      "qr_ticket_trips": num("QR Tickets (Ridership)").astype("Int64"), "qr_pct": num("QR %"),
                      "ncmc_card_trips": num("NCMC (Ridership)").astype("Int64"), "ncmc_pct": num("NCMC %"),
                      "total_trips": num("Total Passenger Flow").astype("Int64")}).to_csv(mp, index=False)
    sp = f"{out}/metro_ridership_station_summary.csv"
    if os.path.exists(sp):
        pd.read_csv(sp).drop(columns=["city", "target_kind"], errors="ignore").round(2).to_csv(sp, index=False)
print(sorted(os.listdir(out)))
