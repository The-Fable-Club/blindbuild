"""UK STATS19 2024 road-collision records, decoded to readable labels.

usage: python3 -I real_roads_uk.py <dir with collision/vehicle/casualty-2024.csv> <stats19_schema.csv> <out>
Source: Department for Transport, Road Safety Data (Open Government Licence v3.0).
Code lookup: rOpenSci stats19 package (data-raw/stats19_schema.csv), from the DfT data guide.
"""
import sys, pandas as pd, numpy as np

raw, schema_path, out = sys.argv[1:4]
S = pd.read_csv(schema_path, dtype=str)

# numeric columns: keep as numbers, missing codes -> blank
NUMERIC = {"speed_limit": {"-1", "99"}, "age_of_driver": {"-1"}, "age_of_casualty": {"-1"},
           "engine_capacity_cc": {"-1"}, "age_of_vehicle": {"-1"},
           "first_road_number": {"-1"}, "second_road_number": {"-1"},
           "number_of_vehicles": set(), "number_of_casualties": set()}
MISSING_LABELS = {"Data missing or out of range", "Unknown", "unknown (self reported)",
                  "Undefined", "Not known", "Missing"}

KEEP = {
 "collision": ["collision_index", "date", "time", "day_of_week", "latitude", "longitude",
   "police_force", "local_authority_ons_district", "local_authority_highway",
   "collision_severity", "number_of_vehicles", "number_of_casualties",
   "first_road_class", "first_road_number", "road_type", "speed_limit",
   "junction_detail", "junction_control", "second_road_class", "second_road_number",
   "pedestrian_crossing", "light_conditions", "weather_conditions", "road_surface_conditions",
   "special_conditions_at_site", "carriageway_hazards", "urban_or_rural_area",
   "did_police_officer_attend_scene_of_accident", "trunk_road_flag"],
 "vehicle": ["collision_index", "vehicle_reference", "vehicle_type",
   "vehicle_manoeuvre", "junction_location", "skidding_and_overturning",
   "hit_object_in_carriageway", "vehicle_leaving_carriageway", "hit_object_off_carriageway",
   "first_point_of_impact", "journey_purpose_of_driver",
   "sex_of_driver", "age_of_driver", "age_band_of_driver", "engine_capacity_cc",
   "propulsion_code", "age_of_vehicle", "generic_make_model", "driver_imd_decile",
   "escooter_flag", "driver_distance_banding"],
 "casualty": ["collision_index", "vehicle_reference", "casualty_reference", "casualty_class",
   "sex_of_casualty", "age_of_casualty", "age_band_of_casualty", "casualty_severity",
   "pedestrian_location", "pedestrian_movement", "car_passenger", "bus_or_coach_passenger",
   "casualty_type", "casualty_imd_decile",
   "escooter_flag", "casualty_distance_banding"],
}
RENAME = {"did_police_officer_attend_scene_of_accident": "police_attended",
          "local_authority_ons_district": "district",
          "local_authority_highway": "highway_authority"}

# codes the lookup lacks (checked against the DfT 2024 guide wording)
EXTRA = {"special_conditions_at_site": {"0": "None reported"}, "carriageway_hazards": {"0": "None reported"},
         "skidding_and_overturning": {"0": "None reported"}, "hit_object_in_carriageway": {"0": "None reported"},
         "hit_object_off_carriageway": {"0": "None reported"}, "casualty_type": {"33": "E-scooter rider"},
         "local_authority_highway": {"E06000063": "Cumberland", "E06000064": "Westmorland and Furness",
                                     "E06000065": "North Yorkshire", "E06000066": "Somerset"}}
# shorten long labels (same meaning)
SHORT = {
 r"^Collision occurred within 5km of (drivers|casualties) home postcode$": "0-5 km",
 r"^Collision occurred between ([\d.]+) and ([\d.]+)km of (drivers|casualties) home postcode$": r"\1-\2 km",
 r"^Collision occurred over 100km of (drivers|casualties) home postcode$": "over 100 km",
 r"^Collision occurred outside UK.*$": "outside UK",
 r"^(Vehicle|Casualty) was not (an e-scooter|using an e-scooter)$": "No",
 r"^(Vehicle|Casualty) was (an e-scooter|using an e-scooter)$": "Yes",
 r"^No - accident was reported using a self completion\s+form \(self rep only\)$": "No - self-reported",
}

def decode(t, df):
    st = S[(S.table == t) & S.code.notna() & S.label.notna()]
    for col in df.columns:
        if col in NUMERIC:
            v = pd.to_numeric(df[col], errors="coerce")
            v[df[col].astype(str).isin(NUMERIC[col])] = np.nan
            df[col] = v.astype("Int64") if col != "age_of_vehicle" else v.astype("Int64")
            continue
        m = st[st.variable == col]
        if len(m) == 0 or col in ("date", "time", "collision_index", "generic_make_model"):
            if col == "generic_make_model":
                df[col] = df[col].replace("-1", pd.NA)
            continue
        mp = dict(zip(m.code, m.label.str.strip()))
        mp.update(EXTRA.get(col, {}))
        lab = df[col].astype(str).map(mp)
        unmapped = df[col][lab.isna() & df[col].notna()].astype(str).value_counts()
        if len(unmapped):
            print(f"  {t}.{col}: unmapped {dict(unmapped.head(5))}")
        lab = lab.where(~lab.isin(MISSING_LABELS), pd.NA)
        df[col] = lab.replace(SHORT, regex=True)
    return df

for t in ["collision", "vehicle", "casualty"]:
    df = pd.read_csv(f"{raw}/{t}-2024.csv", dtype=str, low_memory=False)[KEEP[t]]
    df = decode(t, df)
    if t == "collision":
        df["date"] = pd.to_datetime(df["date"], format="%d/%m/%Y").dt.strftime("%Y-%m-%d")
        for c in ("latitude", "longitude"):
            df[c] = pd.to_numeric(df[c], errors="coerce").round(5)
    df = df.rename(columns=RENAME)
    name = {"collision": "uk_collisions_2024.csv", "vehicle": "uk_vehicles_2024.csv",
            "casualty": "uk_casualties_2024.csv"}[t]
    df.to_csv(f"{out}/{name}", index=False)
    print(t, df.shape)
