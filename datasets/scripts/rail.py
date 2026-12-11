"""Synthetic train running records: Chennai suburban + long-distance trains from Chennai, Aug-Nov 2025."""
import os, sys
import numpy as np, pandas as pd
rng = np.random.default_rng(31)
out, weather_csv = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
lines = {  # line: [(code, name, minutes from origin)]
    "Beach-Tambaram-Chengalpattu": [("MSB", "Chennai Beach", 0), ("MS", "Chennai Egmore", 7), ("MBM", "Mambalam", 17), ("SP", "Saidapet", 21), ("GDY", "Guindy", 24),
        ("STM", "St. Thomas Mount", 28), ("MN", "Meenambakkam", 31), ("TLM", "Tirusulam", 33), ("PV", "Pallavaram", 36), ("CMP", "Chromepet", 39),
        ("TBM", "Tambaram", 45), ("PRGL", "Perungalathur", 49), ("VDR", "Vandalur", 53), ("GI", "Guduvancheri", 59), ("MMNK", "Maraimalai Nagar", 65), ("CGL", "Chengalpattu", 76)],
    "Central-Arakkonam": [("MAS", "Chennai Central", 0), ("BBQ", "Basin Bridge", 4), ("VPY", "Vyasarpadi Jeeva", 7), ("PER", "Perambur", 10), ("VLK", "Villivakkam", 15),
        ("ABU", "Ambattur", 22), ("AVD", "Avadi", 30), ("PAB", "Pattabiram", 35), ("TI", "Tiruninravur", 41), ("TRL", "Tiruvallur", 52), ("AJJ", "Arakkonam", 78)],
    "Central-Gummidipoondi": [("MAS", "Chennai Central", 0), ("BBQ", "Basin Bridge", 4), ("KOK", "Korukkupet", 9), ("TVT", "Tiruvottiyur", 17), ("ENR", "Ennore", 24),
        ("MJR", "Minjur", 37), ("PON", "Ponneri", 47), ("GPD", "Gummidipoondi", 62)],
    "MRTS Beach-Velachery": [("MSB", "Chennai Beach", 0), ("MKK", "Chennai Park Town", 4), ("CPK", "Chepauk", 9), ("MTMY", "Thirumayilai", 15),
        ("MNDY", "Mandaveli", 18), ("KTBR", "Kasturba Nagar", 22), ("TRMN", "Thiruvanmiyur", 26), ("TYMR", "Taramani", 29), ("PRGD", "Perungudi", 33), ("VLCY", "Velachery", 37)],
}
st = {}
for ln, s in lines.items():
    for c, n, _ in s: st.setdefault(c, (n, set()))[1].add(ln)
trains = []
for ln, s in lines.items():
    head = {"Beach-Tambaram-Chengalpattu": 15, "Central-Arakkonam": 25, "Central-Gummidipoondi": 35, "MRTS Beach-Velachery": 20}[ln]
    for direction in ("UP", "DOWN"):
        t = 4 * 60 + int(rng.integers(0, 20)); k = 0
        while t < 23 * 60 + 15:
            peak = (7 * 60 <= t <= 10 * 60 + 30) or (17 * 60 <= t <= 20 * 60 + 30)
            short = ln.startswith("Beach-T") and k % 3 == 1  # some only run Beach-Tambaram
            stops = s if not short else s[:11]
            if direction == "DOWN": stops = [(c, n, stops[-1][2] - m) for c, n, m in reversed(stops)]
            fast = ln.startswith("Beach-T") and peak and k % 4 == 0
            no = f"{ {'Beach-Tambaram-Chengalpattu': 40, 'Central-Arakkonam': 43, 'Central-Gummidipoondi': 42, 'MRTS Beach-Velachery': 41}[ln] }{len(trains) % 900 + 100}"
            trains.append(dict(train_no=no, name=f"{stops[0][1]} - {stops[-1][1]} {'Fast ' if fast else ''}EMU", service="Suburban EMU", line=ln,
                               days="Daily" if k % 9 else "Mon-Sat", dep=t, stops=[(c, m) for c, _, m in stops] if not fast else [(c, m * 0.85) for i, (c, _, m) in enumerate(stops) if i % 2 == 0 or i == len(stops) - 1]))
            t += head // (2 if peak else 1) + int(rng.integers(-2, 3)); k += 1
# long-distance (fictional numbers, real station names)
LD = [("Chennai Central", "Bengaluru City", "Express", 6 * 60 + 5, [("MAS", 0), ("AJJ", 70), ("KPD", 125), ("JTJ", 230), ("BWT", 290), ("SBC", 385)]),
      ("Chennai Central", "Mumbai CSMT", "Mail", 22 * 60 + 50, [("MAS", 0), ("AJJ", 75), ("RU", 145), ("GTL", 450), ("RC", 640), ("SUR", 950), ("PUNE", 1260), ("CSMT", 1440)]),
      ("Chennai Egmore", "Madurai", "Express", 21 * 60 + 40, [("MS", 0), ("TBM", 30), ("CGL", 60), ("VM", 150), ("TPJ", 330), ("DG", 420), ("MDU", 490)]),
      ("Chennai Egmore", "Kanniyakumari", "Superfast", 17 * 60 + 15, [("MS", 0), ("TBM", 30), ("VM", 140), ("TPJ", 310), ("MDU", 450), ("TEN", 570), ("NCJ", 640), ("CAPE", 720)]),
      ("Chennai Central", "Coimbatore", "Superfast", 7 * 60 + 10, [("MAS", 0), ("KPD", 115), ("JTJ", 210), ("SA", 300), ("ED", 365), ("TUP", 410), ("CBE", 455)]),
      ("Chennai Central", "New Delhi", "Superfast", 22 * 60 + 0, [("MAS", 0), ("GDR", 170), ("BZA", 400), ("BPQ", 990), ("NGP", 1210), ("BPL", 1600), ("NDLS", 2010)]),
      ("Chennai Central", "Howrah", "Mail", 23 * 60 + 45, [("MAS", 0), ("GDR", 160), ("BZA", 380), ("VSKP", 740), ("BAM", 980), ("BBS", 1150), ("HWH", 1610)]),
      ("Chennai Egmore", "Puducherry", "Express", 18 * 60 + 0, [("MS", 0), ("TBM", 30), ("CGL", 65), ("VM", 160), ("PDY", 210)]),
      ("Chennai Central", "Thiruvananthapuram", "Mail", 19 * 60 + 45, [("MAS", 0), ("KPD", 125), ("SA", 320), ("CBE", 470), ("PGT", 540), ("TCR", 640), ("ERS", 720), ("TVC", 960)]),
      ("Chennai Egmore", "Rameswaram", "Express", 17 * 60 + 45, [("MS", 0), ("TBM", 30), ("VM", 150), ("TPJ", 330), ("MDU", 470), ("RMD", 590), ("RMM", 660)])]
names = {"KPD": "Katpadi", "JTJ": "Jolarpettai", "BWT": "Bangarapet", "SBC": "KSR Bengaluru City", "RU": "Renigunta", "GTL": "Guntakal", "RC": "Raichur",
         "SUR": "Solapur", "PUNE": "Pune", "CSMT": "Mumbai CSMT", "VM": "Villupuram", "TPJ": "Tiruchchirappalli", "DG": "Dindigul", "MDU": "Madurai",
         "TEN": "Tirunelveli", "NCJ": "Nagercoil", "CAPE": "Kanniyakumari", "SA": "Salem", "ED": "Erode", "TUP": "Tiruppur", "CBE": "Coimbatore",
         "GDR": "Gudur", "BZA": "Vijayawada", "BPQ": "Balharshah", "NGP": "Nagpur", "BPL": "Bhopal", "NDLS": "New Delhi", "VSKP": "Visakhapatnam",
         "BAM": "Brahmapur", "BBS": "Bhubaneswar", "HWH": "Howrah", "PDY": "Puducherry", "PGT": "Palakkad", "TCR": "Thrissur", "ERS": "Ernakulam",
         "TVC": "Thiruvananthapuram", "RMD": "Ramanathapuram", "RMM": "Rameswaram"}
for c, n in names.items(): st.setdefault(c, (n, {"Long distance"}))
for i, (o, d, typ, dep, stops) in enumerate(LD):
    for direction in (0, 1):
        s = stops if direction == 0 else [(c, stops[-1][1] - m) for c, m in reversed(stops)]
        dp = dep if direction == 0 else (dep + 11 * 60 + 13 * i) % (24 * 60)
        trains.append(dict(train_no=str(12601 + 2 * i + direction + 40 * (typ == "Express")), name=f"{o if direction == 0 else d} - {d if direction == 0 else o} {typ}",
                           service=typ, line="Long distance", days="Daily", dep=dp, stops=s))
# weather/disruption days (heavy rain, signal failure, block work)
days = pd.date_range("2025-08-01", "2025-11-30")
# REAL daily Chennai rainfall (Open-Meteo), in IMD bands: light 2.5-15.5 mm, moderate 15.6-64.4, heavy 64.5+
_w = pd.read_csv(weather_csv, parse_dates=["date"]).set_index("date").precipitation_sum
rain = {d: int(np.digitize(float(_w.get(d, 0)), [2.5, 15.6, 64.5])) for d in days}
disrupt = {d: rng.random() < 0.035 for d in days}
rows = []; tt = []
for tr in trains:
    for c, m in tr["stops"]:
        tt.append(dict(train_no=tr["train_no"], station_code=c, scheduled_time=f"{int(tr['dep'] + m) // 60 % 24:02d}:{int(tr['dep'] + m) % 60:02d}", day_offset=int((tr["dep"] + m) // (24 * 60))))
    sub = tr["service"] == "Suburban EMU"
    for d in days:
        if tr["days"] == "Mon-Sat" and d.weekday() == 6: continue
        if sub and d.weekday() == 6 and rng.random() < 0.06: continue  # Sunday block cancellations
        cancelled = rng.random() < (0.012 + 0.05 * disrupt[d] + 0.02 * (rain[d] == 3))
        delay = max(0, rng.normal(1 if sub else 6, 2 if sub else 8))
        peak = 7 * 60 <= tr["dep"] <= 10 * 60 or 17 * 60 <= tr["dep"] <= 20 * 60
        for j, (c, m) in enumerate(tr["stops"]):
            if cancelled: rows.append((d.date(), tr["train_no"], c, j + 1, None, None, "Cancelled")); continue
            step = rng.exponential(0.25 if sub else 2.5) + (0.35 if sub and peak else 0) + (rain[d] * (0.4 if sub else 1.8) * rng.random()) + (disrupt[d] * rng.exponential(2 if sub else 6))
            if rng.random() < (0.004 if sub else 0.02): step += rng.exponential(15)  # incident
            delay = max(0, delay + step - (0.4 if not sub and j > 1 else 0.1) * rng.random() * 3)
            sched = tr["dep"] + m
            rows.append((d.date(), tr["train_no"], c, j + 1, f"{int(sched) // 60 % 24:02d}:{int(sched) % 60:02d}", int(round(delay)), "Ran"))
R = pd.DataFrame(rows, columns=["date", "train_no", "station_code", "stop_seq", "scheduled_time", "delay_minutes", "status"])
R["weather_flag"] = R["date"].map(lambda d: ["", "Light rain", "Moderate rain", "Heavy rain"][rain[pd.Timestamp(d)]])
R.loc[R.sample(frac=0.01, random_state=7).index, "delay_minutes"] = None  # not reported
R.to_csv(f"{out}/train_runs.csv", index=False)
pd.DataFrame(tt).to_csv(f"{out}/timetable.csv", index=False)
pd.DataFrame([dict(train_no=t["train_no"], train_name=t["name"], service=t["service"], line=t["line"], runs_on=t["days"],
                   origin=st[t["stops"][0][0]][0], destination=st[t["stops"][-1][0]][0], num_stops=len(t["stops"])) for t in trains]).to_csv(f"{out}/trains.csv", index=False)
pd.DataFrame([dict(station_code=c, station_name=n, lines="; ".join(sorted(l))) for c, (n, l) in st.items()]).to_csv(f"{out}/stations.csv", index=False)
print(len(trains), "trains", len(R), "rows", R.groupby(R.train_no.str.len() == 5).delay_minutes.mean().round(1).to_dict())
