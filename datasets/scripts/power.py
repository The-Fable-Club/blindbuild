"""Synthetic smart-meter readings: one 20-flat apartment block (flats + common areas) and 4 small shops, hourly, Dec 2024 - Nov 2025."""
import os, sys
import numpy as np, pandas as pd
rng = np.random.default_rng(41)
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
H = pd.date_range("2024-12-01", "2025-11-30 23:00", freq="h")
hr, mo, wd = H.hour.values, H.month.values, H.weekday.values
# outdoor temperature proxy for Chennai (deg C)
temp = 29 + 4 * np.sin(2 * np.pi * (H.dayofyear.values - 60) / 365) - 3.5 * np.cos(2 * np.pi * (hr - 15) / 24) + rng.normal(0, 0.8, len(H))
hot = np.clip((temp - 27) / 8, 0, 1.4)
outage = np.zeros(len(H), bool)
for s in rng.choice(len(H) - 4, 22, replace=False): outage[s:s + rng.integers(1, 4)] = True
meters, frames = [], []
def save(mid, kind, desc, cols):
    df = pd.DataFrame({"meter_id": mid, "datetime": H, **{k: np.round(np.where(outage, 0, np.clip(v, 0, None)), 3) for k, v in cols.items()}})
    df["total_kwh"] = df[[c for c in cols]].sum(axis=1).round(3)
    df["outdoor_temp_c"] = temp.round(1)
    frames.append(df)
    meters.append(dict(meter_id=mid, type=kind, description=desc))
# 20 flats
for f in range(1, 21):
    floor = (f - 1) // 4 + 1; fid = f"FLAT-{floor}{(f - 1) % 4 + 1:02d}"
    ppl = int(rng.integers(1, 6)); acs = int(rng.integers(0, 3)); wfh = rng.random() < 0.35; away = rng.random() < 0.1
    home = np.where((hr >= 18) | (hr < 8) | (wd >= 5) | wfh, 1.0, 0.35)
    vac = np.zeros(len(H)); 
    for _ in range(rng.integers(0, 3)):
        s = rng.integers(0, len(H) - 240); vac[s:s + rng.integers(72, 240)] = 1
    occ = home * (1 - 0.9 * vac) * (0.2 if away else 1)
    ac = acs * 1.1 * hot * np.where((hr >= 22) | (hr < 6), 1.0, np.where(hr >= 13, 0.5, 0.15)) * occ * (rng.random(len(H)) < 0.85)
    fridge = 0.045 + 0.02 * hot + rng.normal(0, 0.005, len(H)) + (0.03 if rng.random() < 0.25 else 0)  # some old fridges
    light = ppl * 0.03 * np.where((hr >= 18) & (hr <= 23), 1, np.where((hr >= 6) & (hr <= 8), 0.4, 0.05)) * occ
    geyser = np.where(np.isin(hr, [6, 7]) & (mo <= 2) | np.isin(hr, [6]) & (mo > 2), 1.6 * ppl / 3 * (rng.random(len(H)) < 0.7), 0) * occ
    kitchen = np.where(np.isin(hr, [7, 8, 12, 13, 19, 20]), 0.35 * (ppl / 3) * rng.random(len(H)), 0.02) * occ
    wash = np.where((wd >= 5) & np.isin(hr, [9, 10]) | (rng.random(len(H)) < 0.01), 0.5, 0) * occ
    fans_tv = (0.06 * ppl * (1 - 0.6 * (ac > 0)) + 0.08 * np.isin(hr, range(19, 23))) * occ
    standby = np.full(len(H), 0.02 + 0.03 * (rng.random() < 0.3))  # some flats leave lots on standby
    save(fid, "Apartment flat", f"{ppl} resident{"s" if ppl > 1 else ""}, {acs} AC(s){', works from home' if wfh else ''}{', often away' if away else ''}",
         dict(air_conditioner=ac, refrigerator=fridge, lighting=light, water_heater=geyser, kitchen=kitchen, washing_machine=wash,
              fans_tv_other=fans_tv, standby=standby))
# common areas
pump_leak = np.where(H >= pd.Timestamp("2025-07-10"), 0.6, 0) * (H < pd.Timestamp("2025-08-05"))  # float valve fault: pump runs too long
save("COMMON-PUMP", "Apartment common area", "Borewell + sump-to-overhead-tank motor",
     dict(water_pump=np.where(np.isin(hr, [5, 6, 17, 18]), 2.2, 0) + 0.15 * (rng.random(len(H)) < 0.08) * 2.2 + pump_leak * (hr % 2 == 0)))
save("COMMON-LIFT", "Apartment common area", "One 6-passenger lift", dict(lift=0.25 + 0.9 * np.isin(hr, [7, 8, 9, 18, 19, 20]) * rng.random(len(H)) + 0.05 * rng.random(len(H))))
corr = np.where((hr >= 18) | (hr < 6), 1.2, 0.0) + np.where((hr >= 6) & (hr < 18) & (H >= pd.Timestamp("2025-03-01")) & (H < pd.Timestamp("2025-05-15")), 1.2, 0)  # timer fault: lights on in daytime
save("COMMON-LIGHTS", "Apartment common area", "Corridor, staircase, parking and gate lights (timer controlled)", dict(lighting=corr * 0.9))
# small shops
open_ = lambda o, c: ((hr >= o) & (hr < c)).astype(float)
save("SHOP-CAFE1", "Small cafe", "20-table cafe, open 7am-11pm, 2 ACs, espresso machine, 2 fridges",
     dict(air_conditioner=2 * 1.3 * (0.4 + hot) * open_(10, 23), coffee_machine=np.where(open_(7, 23) > 0, 0.4 + 1.6 * np.isin(hr, [8, 9, 16, 17, 18]) * rng.random(len(H)), 0.12),
          refrigeration=0.35 + 0.1 * hot, kitchen=open_(7, 22) * (0.8 + 1.5 * np.isin(hr, [12, 13, 19, 20, 21]) * rng.random(len(H))),
          lighting=open_(7, 23) * 0.6 + np.where(open_(7, 23) == 0, 0.25, 0), other=0.08))
save("SHOP-CAFE2", "Small cafe", "Tea and snacks shop, open 6am-10pm, no AC, deep freezer",
     dict(refrigeration=0.25 + 0.08 * hot, kitchen=open_(6, 22) * (0.5 + 1.0 * np.isin(hr, [7, 8, 16, 17, 18]) * rng.random(len(H))),
          lighting=open_(6, 22) * 0.3, fans=open_(6, 22) * 0.25 * (0.5 + hot)))
save("SHOP-KIRANA", "Small shop", "Neighbourhood grocery, open 7am-10pm, 2 fridges, 1 freezer",
     dict(refrigeration=0.5 + 0.15 * hot, lighting=open_(7, 22) * 0.4, fans=open_(7, 22) * 0.2 * (0.5 + hot), other=0.05))
save("SHOP-TAILOR", "Small shop", "Tailoring shop, open 9am-8pm, 3 machines", dict(machines=open_(9, 20) * 0.35 * rng.random(len(H)) * (wd != 6),
     lighting=open_(9, 20) * 0.25, fans=open_(9, 20) * 0.15 * (0.5 + hot)))
df = pd.concat(frames)  # wide: one row per meter-hour, one column per appliance (blank = meter has no such appliance)
front = ["meter_id", "datetime", "total_kwh", "outdoor_temp_c"]
df = df[front + [c for c in df.columns if c not in front]]
df.to_csv(f"{out}/meter_readings_hourly.csv", index=False)
pd.DataFrame(meters).to_csv(f"{out}/meters.csv", index=False)
tariff = pd.DataFrame([
    ("Domestic (LT-1A)", "0-100 units/month (bi-monthly 0-200 billed per TN slab rules)", 0.0), ("Domestic (LT-1A)", "101-400", 4.80), ("Domestic (LT-1A)", "401-500", 6.45),
    ("Domestic (LT-1A)", "501-600", 8.55), ("Domestic (LT-1A)", "601-800", 9.65), ("Domestic (LT-1A)", "801-1000", 10.70), ("Domestic (LT-1A)", "Above 1000", 11.80),
    ("Common area (LT-1D)", "All units", 8.55), ("Commercial (LT-5)", "0-100", 6.45), ("Commercial (LT-5)", "Above 100", 9.70)],
    columns=["category", "slab_units", "rs_per_unit"])
tariff.to_csv(f"{out}/tariff_approx.csv", index=False)
print(len(df), df.groupby("meter_id").total_kwh.sum().round().to_dict())
