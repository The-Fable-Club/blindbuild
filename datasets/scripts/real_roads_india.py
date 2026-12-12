"""India road-accident totals from MoRTH 'Road Accidents in India' report tables (via Kaggle mirrors).

usage: python3 -I real_roads_india.py <raw dir> <out>
"""
import sys, re, pandas as pd

raw, out = sys.argv[1:3]
fix = lambda s: re.sub(r"\s+", " ", str(s)).strip()

# 1. states 2017-2020 (MoRTH report annexures)
d = pd.read_csv(f"{raw}/India_Injury_Road_Accident_Fatality_2017-2020.csv")
d.columns = [fix(c) for c in d.columns]
d["State"] = d["State"].map(fix)
rows = []
for _, r in d.iterrows():
    for y in (2017, 2018, 2019, 2020):
        g = lambda name: r.get(name.format(y=y))
        rows.append({
            "state": r["State"], "year": y,
            "accidents": g("Road Accidents during {y}"),
            "killed": g("Persons Killed {y}"),
            "injured": g("Persons Injured - {y}"),
            "accidents_per_lakh_population": g("Total Number of Accidents Per Lakh Population - {y}") if y > 2017 else r.get("Accidents Per Lakh Population - 2017"),
            "killed_per_lakh_population": g("Persons Killed Per Lakh Population - {y}"),
            "share_of_india_deaths_pct": g("Share in Death- {y}"),
        })
s = pd.DataFrame(rows)
s["state"] = s.state.replace({"Total": "All India"})
s.loc[s.state == "All India", "share_of_india_deaths_pct"] = None  # source row is wrong for 2020 (87.2)
for c in ("accidents", "killed", "injured"):
    s[c] = pd.to_numeric(s[c], errors="coerce").astype("Int64")
s.to_csv(f"{out}/india_states_2017_2020.csv", index=False)
print("states", s.shape)

# 2. states by time of day and by month, 2001-2014
for src, name in (("only_road_accidents_data3.csv", "india_states_by_hour_2001_2014.csv"),
                  ("only_road_accidents_data_month2.csv", "india_states_by_month_2001_2014.csv")):
    t = pd.read_csv(f"{raw}/{src}")
    t.columns = [fix(c) for c in t.columns]
    ren = {"STATE/UT": "state", "YEAR": "year", "Total": "total", "TOTAL": "total"}
    for c in t.columns:
        m = re.match(r"(\d+)-(\d+) hrs\.? \((Night|Day)\)", c)
        if m:
            ren[c] = f"hrs_{int(m.group(1)):02d}_{int(m.group(2)):02d}"
        elif c.isupper() and c not in ren:
            ren[c] = c.lower()[:3]
    t = t.rename(columns=ren)
    t["state"] = t.state.map(fix)
    t.to_csv(f"{out}/{name}", index=False)
    print(name, t.shape, list(t.columns))

# 2b. deaths by mode of transport, 2001-2014 (if downloaded)
import os
if os.path.exists(f"{raw}/acc_mode.csv"):
    a = pd.read_csv(f"{raw}/acc_mode.csv").rename(columns={"State/UT": "state", "Year": "year", "Mode": "mode", "Total": "deaths"})
    a["state"] = a.state.map(fix)
    a.to_csv(f"{out}/india_deaths_by_mode_2001_2014.csv", index=False)
    print("by mode", a.shape)

# 3. million-plus cities by junction type, 2019
c = pd.read_csv(f"{raw}/accidents_2019.csv")
c.columns = [fix(x) for x in c.columns]
rows = []
for _, r in c.iterrows():
    for j in ("T-Junction", "Y-Junction", "Four arm Junction", "Staggered Junction",
              "Round about Junction", "Others", "Total"):
        acc = r.get(f"{j} - Total number of Accidents - Numbers", r.get(f"{j} - Total number of Accidents"))
        kil = r.get(f"{j} - Persons Killed - Numbers", r.get(f"{j} - Persons Killed"))
        rows.append({"city": fix(r["States/UTs"]), "junction_type": j.replace("Others", "Other / not at junction"),
                     "accidents": acc, "killed": kil,
                     "grievously_injured": r[f"{j} - Persons Injured - Greviously Injured"],
                     "minor_injured": r[f"{j} - Persons Injured - Minor Injury"],
                     "total_injured": r[f"{j} - Persons Injured - Total Injured"]})
cj = pd.DataFrame(rows)
cj["city"] = cj.city.replace({"Total": "All 50 cities", "Vizaq": "Vizag", "Khozikode": "Kozhikode",
                              "Mallapuram": "Malappuram", "Vadodra": "Vadodara",
                              "Thiruvanthapuram": "Thiruvananthapuram", "Vijaywada city": "Vijayawada"})
cj.to_csv(f"{out}/india_cities_by_junction_2019.csv", index=False)
print("cities", cj.shape)
print(cj[cj.city == "Chennai"].to_string())
print(s[s.state.isin(["Tamil Nadu", "All India"])].to_string())
