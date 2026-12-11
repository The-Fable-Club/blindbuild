"""Community library: real book catalogue + synthetic members, loans, ratings and events (Dec 2023 - Nov 2025)."""
import os, sys
import numpy as np, pandas as pd
rng = np.random.default_rng(29)
cat, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
B = pd.read_csv(cat, sep="|", header=None, names=["title", "author", "language", "first_published", "genre", "audience", "original_language", "year_is_approximate"])
B["first_published"] = B.first_published.astype("Int64")
B = B[["title", "author", "language", "original_language", "first_published", "year_is_approximate", "genre", "audience"]]
B.insert(0, "book_id", [f"BK{i:04d}" for i in range(1, len(B) + 1)])
lvl = {"Children": ["4-6", "7-9", "10-12"], "Young adult": ["13-17"], "Adult": ["18+"], "All ages": ["10-12", "13-17", "18+"]}
def level(r):
    if r.genre == "Picture book": return "4-6"
    if r.genre in ("Folk tales", "Comics & graphic novels") and r.audience == "Children": return rng.choice(["7-9", "10-12"])
    return rng.choice(lvl[r.audience])
B["reading_level"] = [level(r) for r in B.itertuples()]
pop = {"Children's fiction": 1.6, "Picture book": 1.5, "Comics & graphic novels": 2.0, "Fantasy": 1.6, "Folk tales": 1.3, "Mystery & thriller": 1.3, "Historical fiction": 1.2}
B["popularity"] = [pop.get(g, 1.0) * float(rng.lognormal(0, 0.45)) for g in B.genre]
for k, m in (("Ponniyin Selvan", 3.0), ("Diary of a Wimpy Kid", 2.6), ("Harry Potter and the Philosopher's Stone", 2.4), ("Wings of Fire", 2.2), ("Tinkle Digest", 2.5), ("Velpari", 2.0), ("Grandma's Bag of Stories", 2.0), ("Atomic Habits", 1.8), ("Dog Man", 2.2), ("Thirukkural", 1.6), ("Malgudi Days", 1.7)):
    B.loc[B.title.str.startswith(k), "popularity"] *= m
B["copies"] = np.clip(np.round(B.popularity * 1.4 + rng.normal(0, 0.4, len(B))), 1, 6).astype(int)
B["shelf"] = [("C-" if a == "Children" else "Y-" if a == "Young adult" else "A-") + g.split()[0][:4].upper() for a, g in zip(B.audience, B.genre)]
B["added_on"] = [str(pd.Timestamp("2019-06-01") + pd.Timedelta(days=int(rng.integers(0, 1600)))) [:10] for _ in range(len(B))]
late = B.sample(12, random_state=3).index; B.loc[late, "added_on"] = [str(pd.Timestamp("2024-06-01") + pd.Timedelta(days=int(d)))[:10] for d in rng.integers(0, 500, 12)]
# members
N = 950
types = rng.choice(["Child", "Teen", "Adult", "Senior"], N, p=[0.42, 0.18, 0.30, 0.10])
age = {"Child": (5, 12), "Teen": (13, 17), "Adult": (18, 59), "Senior": (60, 82)}
ages = [int(rng.integers(*age[t])) + (1 if t != "Senior" else 0) for t in types]
schools = ["Govt. Higher Secondary School", "Corporation Middle School", "St. Mary's Matriculation School", "Vidya Mandir CBSE School"]
M = pd.DataFrame(dict(member_id=[f"M{i:04d}" for i in range(1, N + 1)], member_type=types, age=ages,
    preferred_language=[rng.choice(["Tamil", "English", "Hindi"], p=([0.35, 0.6, 0.05] if t in ("Child", "Teen") else [0.6, 0.33, 0.07])) for t in types],
    school=[rng.choice(schools, p=[0.35, 0.25, 0.22, 0.18]) if t in ("Child", "Teen") else "" for t in types],
    area=rng.choice(["Anna Nagar", "Arumbakkam", "Aminjikarai", "Koyambedu", "Villivakkam", "Shenoy Nagar", "Kilpauk"], N, p=[0.28, 0.16, 0.14, 0.10, 0.12, 0.12, 0.08]),
    joined_on=[str(pd.Timestamp("2021-01-01") + pd.Timedelta(days=int(d)))[:10] for d in rng.integers(0, 1790, N)]))
M["grade"] = [min(max(a - 5, 1), 12) if t in ("Child", "Teen") else "" for a, t in zip(M.age, M.member_type)]
# each member: an activity rate and a decay (some drift away), genre/language taste
rate = {"Child": 2.2, "Teen": 1.3, "Adult": 1.4, "Senior": 2.0}  # loans/month when active
start, end = pd.Timestamp("2023-12-01"), pd.Timestamp("2025-11-30")
days = pd.date_range(start, end)
def season(d, t):
    f = 1.0
    if t in ("Child", "Teen"):
        if d.month == 5 or (d.month == 4 and d.day > 20): f *= 1.9      # summer holidays
        if d.month in (3,) or (d.month == 4 and d.day <= 20): f *= 0.55 if t == "Teen" else 0.8  # exams
        if d.month == 10 and d.day > 15: f *= 1.2
    if d.weekday() == 0: f *= 0  # closed Mondays
    if d.weekday() in (5, 6): f *= 1.6
    return f
closed = {pd.Timestamp(x) for x in ["2024-01-15", "2024-01-16", "2024-10-31", "2024-12-25", "2025-01-14", "2025-01-15", "2025-10-20", "2024-12-02", "2024-12-03", "2025-08-15", "2024-08-15", "2025-01-26", "2024-01-26"]}  # holidays + Cyclone Fengal
challenge = (pd.Timestamp("2025-04-26"), pd.Timestamp("2025-06-01"))  # summer reading challenge, 2nd year only
book_for = {}
for t in ("Child", "Teen", "Adult", "Senior"):
    ok = {"Child": ["Children", "All ages"], "Teen": ["Young adult", "Children", "All ages"], "Adult": ["Adult", "All ages", "Young adult"], "Senior": ["Adult", "All ages"]}[t]
    book_for[t] = B[B.audience.isin(ok)].index.values
loans = []; lid = 0
for m in M.itertuples():
    joined = pd.Timestamp(m.joined_on)
    r0 = rate[m.member_type] * rng.lognormal(-0.2, 0.7)
    half = rng.choice([120, 365, 900, 5000], p=[0.12, 0.2, 0.28, 0.4])  # days until activity halves
    first = max(joined, start)
    joined_in_challenge = challenge[0] <= joined <= challenge[1]
    pool = book_for[m.member_type]
    w = B.popularity.values[pool] * np.where(B.language.values[pool] == m.preferred_language, 3.0, 0.6)
    w = w / w.sum()
    read = set()
    for d in days:
        if d < first or d in closed: continue
        lam = r0 / 30 * season(d, m.member_type) * 0.5 ** ((d - first).days / half)
        if m.member_type in ("Child", "Teen") and challenge[0] <= d <= challenge[1]: lam *= 1.6 + (0.8 if joined_in_challenge else 0)
        for _ in range(rng.poisson(lam)):
            b = int(rng.choice(pool, p=w))
            if b in read and rng.random() < 0.85: continue
            read.add(b)
            renew = rng.random() < 0.12
            due = d + pd.Timedelta(days=14 + (14 if renew else 0))
            u = rng.random()
            ret = d + pd.Timedelta(days=int(rng.integers(3, 14 + (14 if renew else 0)))) if u < 0.78 else due + pd.Timedelta(days=int(rng.gamma(1.5, 7)) + 1) if u < 0.985 else None
            if ret is not None and ret > end: ret = None
            lid += 1
            late = (ret - due).days if ret is not None and ret > due else 0
            loans.append((f"L{lid:06d}", m.member_id, B.book_id[b], d.date(), due.date(), ret.date() if ret is not None else None, renew, late, min(late, 30) * 1,
                          int(rng.choice([1, 2, 3, 4, 5], p=[0.04, 0.08, 0.2, 0.33, 0.35])) if ret is not None and rng.random() < 0.3 else None))
L = pd.DataFrame(loans, columns=["loan_id", "member_id", "book_id", "borrowed_on", "due_on", "returned_on", "renewed", "days_late", "fine_rs", "rating_on_return"])
L["rating_on_return"] = L.rating_on_return.astype("Int64")
# a few messy rows: lost books, duplicate scans
lost = L[L.returned_on.isna() & (pd.to_datetime(L.borrowed_on) < "2025-06-01")].sample(25, random_state=1).index
L["status"] = np.where(L.returned_on.notna(), "Returned", np.where(pd.to_datetime(L.due_on) < end, "Overdue", "On loan"))
L.loc[lost, "status"] = "Lost"
L = pd.concat([L, L.sample(15, random_state=7)]).sort_values(["borrowed_on", "loan_id"]).reset_index(drop=True)
# events
ev = []; eid = 0
for d in days:
    if d in closed: continue
    kinds = []
    if d.weekday() == 5: kinds.append(("Storytime (Tamil)", "Child", 14))
    if d.weekday() == 6: kinds.append(("Storytime (English)", "Child", 12))
    if d.weekday() == 3 and d.day <= 7: kinds.append(("Senior book circle", "Senior", 9))
    if d.weekday() == 6 and d.day > 21: kinds.append(("Teen quiz", "Teen", 10))
    if challenge[0] <= d <= challenge[1] and d.weekday() in (2, 5): kinds.append(("Summer reading challenge check-in", "Child", 30))
    if d.date() in (pd.Timestamp("2024-04-23").date(), pd.Timestamp("2025-04-23").date()): kinds.append(("World Book Day fair", "All", 80))
    for k, a, mu in kinds:
        eid += 1
        f = 1.6 if (d.month == 5 and a == "Child") else 0.6 if d.month in (3,) and a in ("Teen",) else 1
        ev.append((f"E{eid:04d}", d.date(), k, a, int(rng.poisson(mu * f)), int(rng.integers(0, max(2, int(mu * 0.15))))))
E = pd.DataFrame(ev, columns=["event_id", "date", "event", "audience", "attendees", "new_members_signed_up"])
B.drop(columns="popularity").to_csv(f"{out}/books.csv", index=False)
M.to_csv(f"{out}/members.csv", index=False); L.to_csv(f"{out}/loans.csv", index=False); E.to_csv(f"{out}/events.csv", index=False)
print(len(B), "books", len(M), "members", len(L), "loans", len(E), "events")
print(L.status.value_counts().to_dict())
lm = pd.to_datetime(L.borrowed_on).dt.to_period("M").value_counts().sort_index(); print(lm.to_string())
