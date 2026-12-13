"""India road-accident tables: MoRTH 'Road Accidents in India' and NCRB 'Accidental Deaths & Suicides in India'
report tables (via Kaggle mirrors), reshaped to tidy long CSVs with one spelling per state.

usage: python3 -I real_roads_india.py <raw dir> <out>
  <raw dir> holds the original downloads; <raw dir>/extra holds the 2019-2023 tables (see README for sources).
"""
import os, sys, re, pandas as pd

raw, out = sys.argv[1:3]
ex = f"{raw}/extra"
fix = lambda s: re.sub(r"\s+", " ", str(s)).strip()

ALIAS = {
    "a & n islands": "Andaman & Nicobar Islands", "a & nislands": "Andaman & Nicobar Islands",
    "andaman and nicobar island": "Andaman & Nicobar Islands", "andaman and nicobar islands": "Andaman & Nicobar Islands",
    "d & n haveli": "Dadra & Nagar Haveli", "d&n haveli": "Dadra & Nagar Haveli", "dadra and nagar haveli": "Dadra & Nagar Haveli",
    "daman and diu": "Daman & Diu", "j & k": "Jammu & Kashmir", "jammu and kashmir": "Jammu & Kashmir",
    "delhi (ut)": "Delhi", "delhi (city)": "Delhi", "chandigarh (city)": "Chandigarh", "orissa": "Odisha",
    "total": "All India", "total (all india)": "All India", "all india": "All India",
    "total (cities)": "All 53 cities", "vishakhapatnam": "Visakhapatnam", "vizag": "Visakhapatnam", "vizaq": "Visakhapatnam",
    "nasik": "Nashik", "andhra pradesh": "Andhra Pradesh", "delhi ut": "Delhi", "allahabad(prayagraj)": "Allahabad",
    "asansol durgapur": "Asansol", "tiruchirapalli": "Tiruchirappalli", "khozikode": "Kozhikode", "mallapuram": "Malappuram",
    "vadodra": "Vadodara", "thiruvanthapuram": "Thiruvananthapuram", "vijaywada city": "Vijayawada", "total (50 cities)": "All 50 cities",
}
SMALL = {"and", "of"}


def nm(x):
    """One spelling per state or city."""
    x = fix(x).rstrip("*# ").strip()
    k = x.lower()
    if k in ALIAS:
        return ALIAS[k]
    if x.isupper() or x.islower():
        x = " ".join(w if w in "&" else (w.lower() if w.lower() in SMALL else w.capitalize()) for w in x.split())
    return x[0].upper() + x[1:] if x else x


def skip(name):
    return name in ("", "nan", "Nan") or name.lower() in ("total (states)", "total (uts)")


def save(df, name):
    df.to_csv(f"{out}/{name}", index=False)
    print(name, df.shape)


num = lambda s: pd.to_numeric(s.astype(str).str.replace(",", "").str.strip(), errors="coerce").astype("Int64")

# ---------------------------------------------------------------- 1. states 2017-2020 (MoRTH)
d = pd.read_csv(f"{raw}/India_Injury_Road_Accident_Fatality_2017-2020.csv")
d.columns = [fix(c) for c in d.columns]
rows = []
for _, r in d.iterrows():
    for y in (2017, 2018, 2019, 2020):
        g = lambda name: r.get(name.format(y=y))
        rows.append({
            "state": nm(r["State"]), "year": y,
            "accidents": g("Road Accidents during {y}"),
            "killed": g("Persons Killed {y}"),
            "injured": g("Persons Injured - {y}"),
            "accidents_per_lakh_population": g("Total Number of Accidents Per Lakh Population - {y}") if y > 2017 else r.get("Accidents Per Lakh Population - 2017"),
            "killed_per_lakh_population": g("Persons Killed Per Lakh Population - {y}"),
            "share_of_india_deaths_pct": g("Share in Death- {y}"),
        })
s = pd.DataFrame(rows)
s.loc[s.state == "All India", "share_of_india_deaths_pct"] = None  # source row is wrong for 2020 (87.2)
for c in ("accidents", "killed", "injured"):
    s[c] = pd.to_numeric(s[c], errors="coerce").astype("Int64")
save(s, "india_states_2017_2020.csv")

# ---------------------------------------------------------------- 2. states accidents 2019-2023 (MoRTH 2023 report)
s23 = pd.read_csv(f"{ex}/morth_states_2019_2023.csv", encoding="utf-8-sig")
s23 = s23[s23["Sl No"].astype(str).str.match(r"^(\d+|Total)$")]
rows = []
for _, r in s23.iterrows():
    for y in range(2019, 2024):
        rows.append({"state": nm(r["State"]), "year": y, "accidents": r[f"{y} Accidents"]})
s23 = pd.DataFrame(rows)
s23["accidents"] = num(s23.accidents)
save(s23, "india_states_accidents_2019_2023.csv")

# ---------------------------------------------------------------- 3. states by hour / month 2001-2014, deaths by mode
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
    t["state"] = t.state.map(nm)
    save(t, name)

a = pd.read_csv(f"{raw}/acc_mode.csv").rename(columns={"State/UT": "state", "Year": "year", "Mode": "mode", "Total": "deaths"})
a["state"] = a.state.map(nm)
save(a, "india_deaths_by_mode_2001_2014.csv")

# ---------------------------------------------------------------- 4. big cities by junction type 2019 (MoRTH)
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
cj["city"] = cj.city.replace({"Total": "All 50 cities"}).map(nm)
save(cj, "india_cities_by_junction_2019.csv")

# ---------------------------------------------------------------- 5. MoRTH 2019 state tables (wide "Category - measure" headers)
def measure(m):
    m = m.lower()
    if "rank" in m: return None
    if "female" in m: return "killed_female"
    if "male" in m: return "killed_male"
    if "greviously" in m or "grievously" in m: return "grievously_injured"
    if "minor" in m: return "minor_injured"
    if "total injured" in m: return "injured"
    if "killed" in m or m == "total": return "killed"
    if "accident" in m: return "accidents"
    return m


def melt(path, catcol, rename=None, year=2019):
    d = pd.read_csv(path)
    rows = []
    for _, r in d.iterrows():
        st = nm(r.iloc[0])
        if skip(st): continue
        rec = {}
        for col in d.columns[1:]:
            parts = [fix(p) for p in col.split(" - ")]
            m = measure(" ".join(parts[1:]))
            if m is None: continue
            cat = parts[0]
            cat = rename(cat) if callable(rename) else (rename or {}).get(cat, cat)
            rec.setdefault(cat, {})[m] = r[col]
        for cat, v in rec.items():
            rows.append({"state": st, "year": year, catcol: cat, **v})
    df = pd.DataFrame(rows)
    for k in df.columns[3:]:
        df[k] = num(df[k])
    return df


def road_user(x):
    k = fix(x).lower()
    for pre, lab in (("ped", "Pedestrian"), ("bicy", "Bicycle"), ("two", "Two-wheeler"), ("auto", "Auto-rickshaw"),
                     ("car", "Car, taxi, van or LMV"), ("truck", "Truck or lorry"), ("bus", "Bus"),
                     ("other non", "E-rickshaw / other non-motorised"), ("others", "Other"), ("total", "Total")):
        if k.startswith(pre): return lab
    return fix(x)


v = melt(f"{ex}/morth2019_violations.csv", "violation", {
    "Over-Speeding": "Over-speeding", "Drunken Driving/ Consumption of alcohol and drug": "Drunk driving / drugs",
    "Driving on Wrong side": "Driving on wrong side", "Jumping Red Light": "Jumping red light",
    "Use of Mobile Phone": "Using mobile phone", "Others": "Other"})
save(v, "india_states_by_violation_2019.csv")

w = melt(f"{ex}/morth2019_weather.csv", "weather", {"Sunny/Clear": "Sunny / clear", "Foggy and Misty": "Foggy / misty",
                                                    "Hail/Sleet": "Hail / sleet"})
save(w, "india_states_by_weather_2019.csv")

tc = melt(f"{ex}/morth2019_traffic_control.csv", "traffic_control", {
    "Traffic Light Signal": "Traffic light", "Police Controlled": "Police controlled", "Stop Sign": "Stop sign",
    "Flashing Signal/Blinker": "Flashing signal / blinker", "Uncontrolled": "Uncontrolled"})
save(tc, "india_states_by_traffic_control_2019.csv")

ru = melt(f"{ex}/morth2019_road_user.csv", "road_user", road_user)
sx = melt(f"{ex}/morth2019_killed_by_sex.csv", "road_user", road_user)
ru = ru.merge(sx[["state", "road_user", "killed_male", "killed_female"]], on=["state", "road_user"], how="left")
tot = ru[ru.road_user != "Total"].groupby("state")[["killed_male", "killed_female"]].sum(min_count=1)
for k in ("killed_male", "killed_female"):
    ru.loc[ru.road_user == "Total", k] = ru.loc[ru.road_user == "Total", "state"].map(tot[k]).values
ru = ru[["state", "year", "road_user", "accidents", "killed", "killed_male", "killed_female", "grievously_injured", "minor_injured"]]
save(ru, "india_states_by_road_user_2019.csv")

rows = []
for f, victim in (("morth2019_pedestrians_hit_by.csv", "Pedestrian"), ("morth2019_two_wheelers_hit_by.csv", "Two-wheeler rider")):
    d = pd.read_csv(f"{ex}/{f}")
    for _, r in d.iterrows():
        st = nm(r.iloc[0])
        if skip(st): continue
        for col in d.columns[1:]:
            rows.append({"state": st, "year": 2019, "victim": victim, "hit_by": road_user(col), "killed": r[col]})
hb = pd.DataFrame(rows)
hb["hit_by"] = hb.hit_by.replace({"E-rickshaw / other non-motorised": "E-rickshaw / other"})
hb["killed"] = num(hb.killed)
save(hb, "india_states_killed_by_hitting_vehicle_2019.csv")

d = pd.read_csv(f"{ex}/morth2019_pedestrians_by_age.csv")
rows = []
for _, r in d.iterrows():
    st = nm(r.iloc[0])
    if skip(st): continue
    rec = {}
    for col in d.columns[1:]:
        parts = [fix(p) for p in col.split(" - ")]
        rec.setdefault(parts[0], {})["killed_" + parts[-1].lower()] = r[col]
    for age, val in rec.items():
        rows.append({"state": st, "year": 2019, "age_group": age.replace("Less than 18 years", "Under 18").replace(" Years", "").replace("60 and Above", "60+"), **val})
pa = pd.DataFrame(rows)
for k in ("killed_male", "killed_female"):
    pa[k] = num(pa[k])
save(pa, "india_states_pedestrians_killed_by_age_2019.csv")

# ---------------------------------------------------------------- 6. road condition 2014 and 2016 (MoRTH)
d = pd.read_csv(f"{ex}/road_condition_2014_2016.csv")
GROUP14 = {}
for g, cats in (("Road type", ["Surfaced Roads", "Metalled Roads", "Kutcha Roads"]),
                ("Dry or wet", ["Dry road", "Wet road"]),
                ("Surface", ["Good surface", "Loose Surface", "Rutted/Pot holes", "Road under repair/construction",
                             "Corrugated/Wavy road", "Slippery surface", "Snowy", "Muddy", "Oily", "Speed breaker", "Others"]),
                ("Curve", ["Straight Road", "Slight Curve", "Sharp Curve"]),
                ("Slope", ["Flat Road", "Gentle Incline", "Steep Incline", "Hump", "Dip"])):
    for c_ in cats: GROUP14[c_] = g
rows = {}
for col in d.columns[2:]:
    m = re.match(r"^(.*?)\s*-\s*(?:Number of )?(?:Persons )?(Accidents?|Killed|Injured)\s*-\s*(\d{4})$", fix(col))
    if not m:
        raise SystemExit(f"unparsed {col}")
    cat, meas, yr = m.group(1).strip(), m.group(2).lower(), int(m.group(3))
    meas = "accidents" if meas.startswith("accident") else meas
    for _, r in d.iterrows():
        st = nm(r["State/ UT"])
        if skip(st): continue
        key = (st, yr, GROUP14.get(cat, "?") if yr == 2014 else "Road feature", cat)
        rows.setdefault(key, {})[meas] = r[col]
rc = pd.DataFrame([{"state": k[0], "year": k[1], "classification": k[2], "road_condition": k[3], **v} for k, v in rows.items()])
rc["road_condition"] = rc.road_condition.replace({"Rutted/Pot holes": "Rutted / potholes", "Pot Holes": "Potholes",
    "Surfaced Roads": "Surfaced road", "Metalled Roads": "Metalled road", "Kutcha Roads": "Kutcha (unpaved) road",
    "Pucca road (Normal Road)": "Pucca road (normal)", "Kutcha road (Normal Road)": "Kutcha road (normal)",
    "Earthern Shoulder Edge Drop": "Earthen shoulder edge drop", "Speed Breakers": "Speed breaker",
    "Road under repair/construction": "Under repair / construction", "Corrugated/Wavy road": "Corrugated / wavy road"})
assert "?" not in set(rc.classification), rc[rc.classification == "?"].road_condition.unique()
for k in ("accidents", "killed", "injured"):
    rc[k] = num(rc[k])
save(rc, "india_states_by_road_condition_2014_2016.csv")

# ---------------------------------------------------------------- 7. NCRB (ADSI) national tables 2017-2019
rows = []
for y in (2017, 2018, 2019):
    d = pd.read_csv(f"{ex}/ncrb_cause_{y}.csv")
    d = d.drop(columns=[c for c in d.columns if c.startswith("Unnamed")])
    d.columns = [fix(c).replace("Persons Injured_", "Persons Injured - ").replace("Persons Died_", "Persons Died - ") for c in d.columns]
    for _, r in d.iterrows():
        cause = fix(r["Cause"])
        if cause in ("Grand Total", "Unmanned Railway Crossing Accidents", "Weather Condition (Total)"): continue
        rows.append({"year": y, "cause": cause, "cases": r["No. of Cases"], "injured": r["Persons Injured - Total"],
                     "died": r["Persons Died - Total"], "died_male": r["Persons Died - Male"], "died_female": r["Persons Died - Female"]})
nc = pd.DataFrame(rows)
nc["cause"] = nc.cause.replace({"Dangerous or Careless Driving//Over-taking/etc.": "Dangerous or careless driving / overtaking",
    "Over speeding": "Over-speeding", "Driving under Influence of Drug/Alcohol": "Driving under influence of drugs / alcohol",
    "Physical Fatigue of Drivers": "Driver fatigue", "Defect in Mechanical condition of Motor Vehicle": "Vehicle mechanical defect",
    "Poor Visibility": "Weather: poor visibility", "Others Causes of Weather Condition": "Weather: other",
    "Lack of Road Infrastructure": "Lack of road infrastructure", "Vehicles Parking at Road Shoulders": "Vehicles parked on road shoulder",
    "Causes Not Known": "Not known", "Other Causes": "Other", "Total Road Accidents": "Total"})
for k in ("cases", "injured", "died", "died_male", "died_female"):
    nc[k] = num(nc[k])
save(nc, "india_by_cause_2017_2019.csv")

d = pd.read_csv(f"{ex}/ncrb_time_2017_2019.csv")
d["time_slot"] = d["Time Of Occurance"].str.extract(r"(\d\d)00 hrs to (\d\d)00").apply(lambda x: f"{x[0]}:00-{x[1]}:00", axis=1)
d = d.rename(columns={"Year": "year", "Accident Count": "accidents"})[["year", "time_slot", "accidents"]].sort_values(["year", "time_slot"])
save(d, "india_by_time_of_day_2017_2019.csv")

# ---------------------------------------------------------------- 8. NCRB states + 53 cities: totals 2019, deaths by place 2017-2019
d = pd.read_csv(f"{ex}/ncrb_states_cities_2019.csv")
LV = {"State": "state", "UT": "union territory", "Union Territory": "union territory", "City": "city"}
rows = []
for _, r in d.iterrows():
    name = nm(r["State/UT/City"])
    if skip(name): continue
    level = "india" if name == "All India" else ("city" if name == "All 53 cities" else LV.get(fix(r["Category"]), fix(r["Category"]).lower()))
    rows.append({"level": level, "name": name, "year": 2019, "road_accidents": r["Road Accidents_Case"],
                 "injured": r["Road Accidents_Injured"], "died": r["Road Accidents_Died"]})
sc = pd.DataFrame(rows)
save(sc, "india_states_cities_ncrb_2019.csv")

PLACE = {"Near School/College/Educational Institution": "Near school / college", "Near Residential Area": "Near homes",
         "Near Religious Place": "Near religious place", "Near Recreation Place/Cinema Hall": "Near recreation place / cinema",
         "Near Factory": "Near factory / industrial area", "Near Factory/Industrial Area": "Near factory / industrial area",
         "At Pedestrian Crossing": "At pedestrian crossing", "Others": "Other"}
rows = {}
for y in (2017, 2018, 2019):
    d = pd.read_csv(f"{ex}/ncrb_place_{y}.csv")
    for _, r in d.iterrows():
        name = nm(r["State/UT/City"])
        if skip(name): continue
        cat = fix(r["Category"])
        level = "india" if name == "All India" else ("city" if name == "All 53 cities" else LV.get(cat, cat.lower()))
        for col in d.columns:
            m = re.match(r"^(Rural|Urban) Area \((.*)\) - (Male|Female|Total)$", fix(col))
            if not m or m.group(2) == "Sub Total": continue
            key = (level, name, y, PLACE[m.group(2)])
            rows.setdefault(key, {"died_male": 0, "died_female": 0, "died": 0})
            rows[key][{"Male": "died_male", "Female": "died_female", "Total": "died"}[m.group(3)]] += int(r[col])
pl = pd.DataFrame([{"level": k[0], "name": k[1], "year": k[2], "place": k[3], **v} for k, v in rows.items()])
save(pl, "india_states_cities_deaths_by_place_2017_2019.csv")

# ---------------------------------------------------------------- 9. Tamil Nadu 1993-2018
d = pd.read_csv(f"{ex}/tamil_nadu_1993_2018.csv", skiprows=2, header=None,
                names=["year", "fatal_accidents", "killed", "grievous_injury_accidents", "grievously_injured",
                       "minor_injury_accidents", "minor_injured", "non_injury_accidents", "total_accidents", "total_killed_or_injured"])
d = d[d.year.notna()]
for k in d.columns:
    d[k] = num(d[k])
save(d, "tamil_nadu_1993_2018.csv")

# ---------------------------------------------------------------- checks against the published reports
chk = [
    (s.query("state=='All India' and year==2019").accidents.item(), 449002),
    (s.query("state=='Tamil Nadu' and year==2019").killed.item(), 10525),
    (v.query("state=='All India' and violation=='Over-speeding'").accidents.item(), 319028),
    (ru.query("state=='Tamil Nadu' and road_user=='Total'").killed.item(), 10525),
    (sc.query("name=='Chennai'").road_accidents.item(), 6871),
    (pl.query("name=='Chennai' and year==2019").died.sum(), 1252),
    (nc.query("year==2019 and cause=='Total'").cases.item(), 437396),
    (d.query("year==2018").total_accidents.item(), 63920),
    (rc.query("state=='Tamil Nadu' and year==2014 and classification=='Road type'").accidents.sum(), 67250),
    (s23.query("state=='Tamil Nadu' and year==2023").accidents.item(), 67213),
]
for got, want in chk:
    print("CHECK", "ok " if got == want else "BAD", got, want)
