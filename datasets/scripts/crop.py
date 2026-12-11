"""Synthetic mandi prices modelled on the Agmarknet schema (Rs/quintal)."""
import os, sys
import numpy as np, pandas as pd
rng = np.random.default_rng(7)
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
markets = [  # market, district, state, size factor, price offset
    ("Koyambedu", "Chennai", "Tamil Nadu", 3.0, 1.06), ("Madurai", "Madurai", "Tamil Nadu", 1.4, 1.00),
    ("Coimbatore", "Coimbatore", "Tamil Nadu", 1.3, 1.02), ("Salem", "Salem", "Tamil Nadu", 1.0, 0.98),
    ("Tiruchirappalli", "Tiruchirappalli", "Tamil Nadu", 1.0, 0.99), ("Oddanchatram", "Dindigul", "Tamil Nadu", 1.6, 0.92),
    ("Hosur", "Krishnagiri", "Tamil Nadu", 1.1, 0.94), ("Kolar", "Kolar", "Karnataka", 1.5, 0.90),
    ("Bengaluru (Binny Mill)", "Bengaluru Urban", "Karnataka", 2.2, 1.05), ("Bowenpally", "Hyderabad", "Telangana", 1.8, 1.03),
    ("Lasalgaon", "Nashik", "Maharashtra", 2.0, 0.88), ("Madanapalle", "Chittoor", "Andhra Pradesh", 1.4, 0.89),
]
# commodity, variety, base Rs/q, seasonal amplitude, peak month(high price), volatility, base arrivals t/day, grade
C = [("Tomato", "Hybrid", 1800, 0.55, 7, 0.09, 120), ("Onion", "Big", 2200, 0.35, 10, 0.05, 150), ("Potato", "Local", 1700, 0.18, 9, 0.03, 110),
     ("Brinjal", "Local", 2400, 0.25, 5, 0.06, 40), ("Bhindi (Ladies Finger)", "Local", 2800, 0.30, 12, 0.06, 30),
     ("Cabbage", "Local", 1300, 0.30, 6, 0.06, 60), ("Carrot", "Ooty", 3000, 0.25, 7, 0.05, 45), ("Beans", "Local", 4000, 0.35, 6, 0.07, 30),
     ("Green Chilli", "Local", 3500, 0.35, 8, 0.07, 25), ("Coriander (Leaves)", "Local", 4500, 0.55, 5, 0.12, 12),
     ("Drumstick", "Local", 4500, 0.60, 1, 0.08, 15), ("Banana", "Poovan", 2600, 0.12, 4, 0.03, 50), ("Coconut", "Medium", 2800, 0.15, 6, 0.02, 35),
     ("Small Onion (Shallot)", "Local", 4000, 0.40, 11, 0.06, 25), ("Rice", "Ponni (Raw)", 4200, 0.04, 9, 0.006, 80),
     ("Tur Dal (Arhar)", "Split", 9500, 0.06, 8, 0.01, 20), ("Groundnut", "Bold", 6200, 0.08, 7, 0.01, 25), ("Lemon", "Local", 4500, 0.45, 4, 0.07, 10)]
dates = pd.date_range("2023-01-01", "2025-11-30", freq="D")
holidays = {pd.Timestamp(d) for d in ["2023-01-15", "2023-01-16", "2023-04-14", "2023-08-15", "2023-11-12", "2024-01-15", "2024-01-16",
                                       "2024-04-14", "2024-08-15", "2024-10-31", "2025-01-14", "2025-01-15", "2025-04-14", "2025-08-15", "2025-10-20"]}
festivals = ["2023-01-15", "2023-10-24", "2023-11-12", "2024-01-15", "2024-10-12", "2024-10-31", "2025-01-14", "2025-10-01", "2025-10-20"]
fest = np.zeros(len(dates))
for f in festivals:
    k = (dates - pd.Timestamp(f)).days.values
    fest += np.where((k > -10) & (k <= 0), 0.10 * (1 + k / 10), 0)
# shocks: (commodity, start, days, size) - e.g. the 2023 tomato spike, 2023 onion export curbs, rain damage in Nov/Dec
shocks = [("Tomato", "2023-06-20", 60, 1.6), ("Onion", "2023-10-15", 50, 0.9), ("Tomato", "2024-10-01", 35, 0.8),
          ("Drumstick", "2024-11-25", 30, 1.0), ("Coriander (Leaves)", "2023-12-02", 20, 1.2), ("Beans", "2025-06-01", 25, 0.6),
          ("Onion", "2025-02-01", 40, -0.35), ("Tomato", "2025-03-05", 45, -0.5), ("Small Onion (Shallot)", "2024-09-01", 45, 0.7)]
rows = []
t = np.arange(len(dates))
for name, var, base, amp, peak, vol, arr in C:
    season = 1 + amp * np.cos(2 * np.pi * (dates.month.values - peak) / 12)
    # common national trend: random walk (AR) shared by all markets
    z = np.zeros(len(dates)); e = rng.normal(0, vol, len(dates))
    for i in range(1, len(dates)): z[i] = 0.97 * z[i - 1] + e[i]
    trend = 1 + 0.06 * t / 365  # mild inflation
    shock = np.zeros(len(dates))
    for c, s, n, size in shocks:
        if c != name: continue
        k = (dates - pd.Timestamp(s)).days.values
        shock += np.where((k >= 0) & (k < n), size * np.sin(np.pi * np.clip(k, 0, n) / n), 0)
    national = base * season * np.exp(z) * trend * (1 + shock) * (1 + fest * (amp > 0.2))
    for mk, dist, st, size, off in markets:
        if name in ("Rice", "Tur Dal (Arhar)") and st != "Tamil Nadu": continue
        if name == "Coconut" and st in ("Maharashtra", "Telangana"): continue
        local = np.zeros(len(dates)); el = rng.normal(0, vol * 0.5, len(dates))
        for i in range(1, len(dates)): local[i] = 0.8 * local[i - 1] + el[i]
        modal = national * off * np.exp(local)
        arrivals = arr * size * (1 / season) ** 0.8 * np.exp(rng.normal(0, 0.18, len(dates))) * (1 - 0.6 * np.clip(shock, 0, None) / 1.6)
        for i, d in enumerate(dates):
            if d.weekday() == 6 and mk not in ("Koyambedu",): continue
            if d in holidays or rng.random() < 0.03: continue  # market closed / not reported
            m = modal[i]; spread = abs(rng.normal(0.12, 0.04))
            mn, mx = m * (1 - spread), m * (1 + spread * 0.9)
            rows.append((d.date(), st, dist, mk, name, var, "FAQ", int(round(mn, -1)), int(round(mx, -1)), int(round(m, -1)), round(max(arrivals[i], 0.5), 1)))
df = pd.DataFrame(rows, columns=["date", "state", "district", "market", "commodity", "variety", "grade", "min_price_rs_per_quintal",
                                 "max_price_rs_per_quintal", "modal_price_rs_per_quintal", "arrivals_tonnes"])
df = df.sort_values(["date", "state", "market", "commodity"])
# a few real-world messy rows: duplicated report, missing arrivals
dup = df.sample(40, random_state=1); df = pd.concat([df, dup]).sort_values(["date", "market", "commodity"])
df.loc[df.sample(300, random_state=2).index, "arrivals_tonnes"] = np.nan
df.to_csv(f"{out}/mandi_prices.csv", index=False)
pd.DataFrame([dict(market=m, district=d, state=s) for m, d, s, *_ in markets]).to_csv(f"{out}/markets.csv", index=False)
print(len(df), df.groupby("commodity").modal_price_rs_per_quintal.median().astype(int).to_dict())
