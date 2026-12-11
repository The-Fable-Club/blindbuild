"""Synthetic Chennai road accident records 2022-2025, modelled on published Indian accident patterns."""
import os, sys
import numpy as np, pandas as pd
rng = np.random.default_rng(21)
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
# location, zone, road type, approx lat, lon, hotspot weight, speed limit
L = [("Kathipara Junction, Guindy", "South", "Grade separator", 13.0067, 80.2058, 9, 50), ("Koyambedu Junction", "West", "Arterial junction", 13.0694, 80.1948, 8, 50),
     ("Padi Junction", "North-West", "Arterial junction", 13.0950, 80.1850, 7, 50), ("Madhya Kailash, OMR", "South", "Arterial junction", 13.0070, 80.2470, 7, 50),
     ("Perungalathur, GST Road", "South", "National highway", 12.9050, 80.0950, 9, 60), ("Tambaram Bypass", "South", "National highway", 12.9300, 80.1150, 8, 70),
     ("Maduravoyal, Poonamallee High Road", "West", "National highway", 13.0650, 80.1650, 9, 60), ("Porur Junction", "West", "Arterial junction", 13.0350, 80.1580, 7, 50),
     ("Sholinganallur Junction, OMR", "South", "Arterial road", 12.9010, 80.2279, 8, 60), ("Thoraipakkam, OMR", "South", "Arterial road", 12.9400, 80.2340, 6, 60),
     ("Akkarai, ECR", "South", "State highway", 12.8900, 80.2520, 6, 70), ("Kovalam, ECR", "South", "State highway", 12.7900, 80.2520, 5, 70),
     ("Anna Salai, Teynampet", "Central", "Arterial road", 13.0400, 80.2480, 6, 50), ("Anna Salai, Gemini Flyover", "Central", "Arterial road", 13.0520, 80.2510, 5, 50),
     ("Kamarajar Salai, Marina", "Central", "Arterial road", 13.0500, 80.2820, 5, 50), ("Vadapalani Junction", "West", "Arterial junction", 13.0500, 80.2120, 6, 40),
     ("Ashok Pillar", "West", "Arterial junction", 13.0330, 80.2120, 5, 40), ("Velachery Main Road, Vijayanagar", "South", "Arterial road", 12.9780, 80.2200, 6, 50),
     ("Inner Ring Road, Vadapalani-Ekkattuthangal", "West", "Arterial road", 13.0250, 80.2050, 6, 60), ("Madhavaram Roundtana", "North", "Arterial junction", 13.1480, 80.2310, 6, 50),
     ("Ennore High Road, Tiruvottiyur", "North", "Arterial road", 13.1650, 80.3000, 6, 50), ("Red Hills Junction", "North", "Arterial junction", 13.1900, 80.1850, 6, 50),
     ("Ambattur Industrial Estate Road", "North-West", "Arterial road", 13.0980, 80.1620, 5, 50), ("Avadi-Poonamallee Road", "West", "State highway", 13.0800, 80.1100, 5, 60),
     ("Medavakkam Junction", "South", "Arterial junction", 12.9200, 80.1920, 6, 50), ("Pallikaranai Radial Road", "South", "Arterial road", 12.9400, 80.2050, 6, 70),
     ("T. Nagar, Usman Road", "Central", "Local road", 13.0400, 80.2330, 3, 30), ("Mylapore, Luz Church Road", "Central", "Local road", 13.0330, 80.2680, 2, 30),
     ("Anna Nagar 2nd Avenue", "West", "Local road", 13.0870, 80.2100, 3, 40), ("Royapuram, Suryanarayana Road", "North", "Local road", 13.1150, 80.2930, 3, 30),
     ("Adyar Signal, LB Road", "South", "Arterial junction", 13.0060, 80.2570, 4, 40), ("Besant Nagar, Elliot's Beach Road", "South", "Local road", 12.9990, 80.2710, 2, 30),
     ("Chromepet, GST Road", "South", "National highway", 12.9510, 80.1410, 7, 50), ("Guindy Industrial Estate", "South", "Local road", 13.0100, 80.2120, 3, 40),
     ("Nungambakkam High Road", "Central", "Arterial road", 13.0600, 80.2420, 3, 40), ("Washermanpet, Ennore High Road", "North", "Arterial road", 13.1130, 80.2890, 4, 40)]
w = np.array([l[5] for l in L], float); w /= w.sum()
dates = pd.date_range("2022-01-01", "2025-11-30 23:00", freq="h")
hour_w = np.array([3, 2.5, 2.2, 2.3, 2.5, 3, 4, 5.5, 6.5, 6, 5, 4.6, 4.5, 4.5, 4.6, 5, 5.8, 6.8, 7.5, 7.2, 6.4, 5.5, 4.8, 4])
p_hour = hour_w[dates.hour] * np.where(dates.weekday >= 5, 1.08, 1.0) * (1 + 0.25 * np.isin(dates.month, [10, 11, 12]))
p_hour = np.asarray(p_hour * (1 - 0.02 * (dates.year - 2022)), float)  # slow decline
def norm(x):
    x = np.array(x, float); return x / x.sum()
N = 23500
idx = rng.choice(len(dates), N, p=p_hour / p_hour.sum())
dt = dates[idx] + pd.to_timedelta(rng.integers(0, 60, N), unit="m")
rows = []
VEH = ["Two-wheeler", "Car", "Auto-rickshaw", "Bus", "Truck/Lorry", "Van/Tempo", "Bicycle", "Cab (app-based)", "Water tanker"]
for i in range(N):
    t = dt[i]; li = rng.choice(len(L), p=w); loc = L[li]
    night = t.hour >= 22 or t.hour < 5
    monsoon = t.month in (10, 11, 12)
    weather = rng.choice(["Clear", "Rain", "Heavy rain", "Fog/Mist", "Cloudy"], p=[0.62, 0.2, 0.06, 0.02, 0.10] if monsoon else [0.86, 0.04, 0.01, 0.03, 0.06])
    light = "Daylight" if 6 <= t.hour < 18 else ("Dusk/Dawn" if t.hour in (5, 18) else ("Dark - street lit" if rng.random() < 0.82 else "Dark - no street light"))
    hw = loc[2] in ("National highway", "State highway")
    v1 = rng.choice(VEH, p=norm([0.44, 0.17, 0.07, 0.05, 0.08 + 0.06 * hw, 0.05, 0.03, 0.06, 0.05 + 0.03 * hw]))
    kind = rng.choice(["Hit from behind", "Head-on", "Side swipe", "Hit pedestrian", "Skid/self-fall", "Hit fixed object", "Run off road", "Right-turn collision"],
                      p=norm([0.24, 0.08 + 0.06 * hw, 0.14, 0.18 - 0.06 * hw, 0.12 + 0.06 * (weather != "Clear"), 0.07, 0.04 + 0.03 * hw, 0.13 - 0.08 * hw]))
    v2 = "Pedestrian" if kind == "Hit pedestrian" else ("None" if kind in ("Skid/self-fall", "Hit fixed object", "Run off road") else rng.choice(VEH))
    cause = rng.choice(["Over-speeding", "Drunk driving", "Wrong-side driving", "Jumping signal", "Using mobile phone", "Careless lane change",
                        "Pothole/road defect", "Poor visibility", "Vehicle defect", "Pedestrian error", "Animal on road"],
                       p=norm([0.38 + 0.1 * hw, 0.04 + 0.1 * night, 0.07, 0.05, 0.04, 0.12, 0.05 + 0.06 * monsoon, 0.02 + 0.04 * (weather != "Clear"), 0.04, 0.05, 0.02]))
    p_fatal = 0.07 + 0.08 * hw + 0.06 * night + 0.05 * (kind in ("Head-on", "Hit pedestrian")) + 0.05 * (v1 in ("Truck/Lorry", "Bus", "Water tanker")) + 0.04 * (cause == "Drunk driving")
    sev = rng.choice(["Fatal", "Grievous injury", "Minor injury", "Non-injury"], p=norm([min(p_fatal, 0.4), 0.32, 0.40, 0.08]))
    killed = int(sev == "Fatal") * (1 + (rng.random() < 0.08))
    injured = 0 if sev == "Non-injury" else int(rng.integers(0 if sev == "Fatal" else 1, 4))
    victim = "Pedestrian" if kind == "Hit pedestrian" else ("Two-wheeler rider" if "Two-wheeler" in (v1, v2) else ("Cyclist" if "Bicycle" in (v1, v2) else rng.choice(["Car occupant", "Auto passenger", "Bus passenger", "Driver"])))
    helmet = rng.choice(["Yes", "No"], p=[0.68, 0.32]) if victim == "Two-wheeler rider" else ""
    age = rng.choice(["Under 18", "18-25", "26-35", "36-45", "46-60", "Over 60"], p=[0.06, 0.27, 0.28, 0.18, 0.14, 0.07] if victim != "Pedestrian" else [0.08, 0.12, 0.16, 0.18, 0.24, 0.22])
    delivery = bool(v1 == "Two-wheeler" and rng.random() < (0.22 if 11 <= t.hour <= 14 or 19 <= t.hour <= 23 else 0.08))
    lat, lon = loc[3] + rng.normal(0, 0.0025), loc[4] + rng.normal(0, 0.0025)
    rows.append(dict(datetime=t, location=loc[0], zone=loc[1], road_type=loc[2], speed_limit_kmph=loc[6], latitude=round(lat, 5), longitude=round(lon, 5),
                     weather=weather, light_condition=light, accident_type=kind, vehicle_1=v1, vehicle_2=v2, delivery_rider_involved=delivery,
                     primary_cause=cause, severity=sev, persons_killed=killed, persons_injured=injured, main_victim=victim, victim_age_group=age,
                     helmet_worn=helmet))
df = pd.DataFrame(rows).sort_values("datetime"); df.insert(0, "accident_id", "")
df["accident_id"] = ["CHN-" + str(d.year) + "-" + f"{i:05d}" for i, d in enumerate(df.datetime)]
df.loc[df.sample(150, random_state=5).index, "victim_age_group"] = ""  # not recorded
df.to_csv(f"{out}/accidents.csv", index=False)
print(len(df), df.severity.value_counts(normalize=True).round(3).to_dict(), df.persons_killed.sum())
