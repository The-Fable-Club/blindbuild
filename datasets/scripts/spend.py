"""Synthetic personal bank/UPI transactions for 5 anonymised Chennai account holders, Nov 2024 - Nov 2025."""
import os, sys, random
import numpy as np, pandas as pd
random.seed(11); rng = np.random.default_rng(11)
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
start, end = pd.Timestamp("2024-11-01"), pd.Timestamp("2025-11-30")
accounts = [
    dict(account_id="A1", persona="First-salary earner, 23, software trainee, shares a flat in Sholinganallur", salary=42000, salary_day=1, rent=9000,
         emi=0, kids=0, sip=0, eat_out=1.6, shop=1.3),
    dict(account_id="A2", persona="Single working mother, 36, two school-going kids, office admin in Ambattur", salary=58000, salary_day=1, rent=14000,
         emi=4200, kids=2, sip=1000, eat_out=0.5, shop=0.9),
    dict(account_id="A3", persona="Married IT professional, 31, home loan in Perumbakkam", salary=115000, salary_day=28, rent=0, emi=38000,
         kids=1, sip=10000, eat_out=1.0, shop=1.2),
    dict(account_id="A4", persona="Delivery partner, 27, paid weekly by two apps, lives with parents in Tondiarpet", salary=0, salary_day=0, rent=0,
         emi=3100, kids=0, sip=0, eat_out=0.7, shop=0.6, weekly=True),
    dict(account_id="A5", persona="Retired teacher, 64, pension, lives with spouse in Mylapore", salary=38000, salary_day=1, rent=0, emi=0,
         kids=0, sip=0, eat_out=0.3, shop=0.5, pension=True),
]
M = {  # category -> list of (merchant, subcategory, min, max, mode weights)
    "Food & Dining": [("SWIGGY", "Food delivery", 150, 650), ("ZOMATO", "Food delivery", 150, 700), ("SARAVANA BHAVAN", "Restaurant", 120, 900),
                      ("A2B ADYAR ANANDA BHAVAN", "Restaurant", 80, 600), ("MURUGAN IDLI SHOP", "Restaurant", 90, 400), ("CHAI KINGS", "Cafe", 40, 180),
                      ("STARBUCKS", "Cafe", 280, 750), ("TEA STALL", "Snacks", 15, 60)],
    "Groceries": [("BIGBASKET", "Online grocery", 400, 2800), ("ZEPTO", "Quick commerce", 120, 900), ("BLINKIT", "Quick commerce", 150, 900),
                  ("RELIANCE SMART", "Supermarket", 500, 3500), ("NILGIRIS", "Supermarket", 200, 1500), ("SRI MURUGAN STORES", "Kirana", 60, 700),
                  ("AAVIN MILK", "Milk", 25, 90), ("VEG VENDOR", "Vegetables", 40, 350)],
    "Transport": [("CHENNAI METRO RAIL", "Metro", 20, 60), ("UBER", "Cab", 120, 550), ("OLA", "Cab", 110, 500), ("RAPIDO", "Bike taxi", 40, 180),
                  ("INDIAN OIL PETROL", "Fuel", 200, 1500), ("HP PETROL PUMP", "Fuel", 200, 1500), ("MTC BUS PASS", "Bus", 1000, 1000)],
    "Shopping": [("AMAZON", "Online shopping", 199, 4500), ("FLIPKART", "Online shopping", 199, 4000), ("MYNTRA", "Clothing", 499, 2999),
                 ("POTHYS", "Clothing", 800, 6000), ("DECATHLON", "Sports", 299, 2500), ("CROMA", "Electronics", 499, 9000)],
    "Bills & Utilities": [("TANGEDCO EB BILL", "Electricity", 600, 3200), ("AIRTEL PREPAID", "Mobile", 299, 699), ("JIO RECHARGE", "Mobile", 239, 666),
                          ("ACT FIBERNET", "Internet", 799, 1199), ("INDANE GAS", "Cooking gas", 870, 920), ("METROWATER", "Water", 150, 450)],
    "Entertainment": [("NETFLIX", "Subscription", 199, 199), ("SPOTIFY", "Subscription", 119, 119), ("BOOKMYSHOW", "Movies", 190, 900),
                      ("PVR CINEMAS", "Movies", 180, 1200), ("STEAM", "Games", 99, 1500)],
    "Health": [("APOLLO PHARMACY", "Pharmacy", 80, 1800), ("MEDPLUS", "Pharmacy", 60, 1500), ("CLINIC CONSULTATION", "Doctor", 300, 800),
               ("CULT FIT", "Fitness", 999, 1999)],
    "Education": [("SCHOOL FEES", "School fees", 9000, 18000), ("STATIONERY SHOP", "Stationery", 50, 600), ("UDEMY", "Online course", 399, 799),
                  ("TUITION CENTRE", "Tuition", 1500, 2500)],
    "Personal Care": [("NATURALS SALON", "Salon", 150, 1200), ("GREEN TRENDS", "Salon", 150, 900)],
    "Gifts & Family": [("UPI TO AMMA", "Family transfer", 2000, 8000), ("UPI TO FRIEND", "Friend", 100, 1500), ("TEMPLE HUNDI", "Donation", 20, 501)],
}
def narr(mode, merchant, amt, d):
    ref = rng.integers(10**11, 10**12)
    if mode == "UPI": return f"UPI/DR/{ref}/{merchant[:18]}/{random.choice(['okaxis','oksbi','ybl','paytm','okicici'])}/Payment"
    if mode == "Card": return f"POS {rng.integers(1000,9999)}XXXXXX{rng.integers(1000,9999)} {merchant[:20]} CHENNAI"
    if mode == "Cash": return "ATM WDL CHENNAI " + str(rng.integers(100000, 999999))
    if mode == "NetBanking": return f"NEFT/{ref}/{merchant[:20]}"
    if mode == "AutoDebit": return f"NACH/{merchant[:20]}/{ref}"
    return merchant
rows = []
def add(acc, d, amt, direction, cat, sub, merchant, mode):
    t = d + pd.Timedelta(minutes=int(rng.integers(7 * 60, 23 * 60)))
    rows.append(dict(account_id=acc["account_id"], datetime=t, amount=round(float(amt), 2), direction=direction, mode=mode,
                     merchant=merchant, category=cat, subcategory=sub, narration=narr(mode, merchant, amt, d)))
for a in accounts:
    k = a
    for d in pd.date_range(start, end):
        dom, festive = d.day, d.month in (10, 11) or (d.month == 1 and d.day < 17)
        # income
        if k.get("weekly") and d.weekday() == 0:
            for app in ("SWIGGY PAYOUT", "ZOMATO PAYOUT"):
                add(k, d, rng.normal(4200, 900) * (1.25 if d.month in (10, 11, 12) else 1), "credit", "Income", "Weekly payout", app, "NetBanking")
        if k["salary_day"] and dom == k["salary_day"]:
            add(k, d, k["salary"] * (1 if not (d.month == 10 and not k.get("pension")) else 1.5), "credit", "Income",
                "Pension" if k.get("pension") else "Salary", "PENSION TN TREASURY" if k.get("pension") else "SALARY CREDIT", "NetBanking")
        # fixed monthly
        if dom == 3 and k["rent"]: add(k, d, k["rent"], "debit", "Rent", "House rent", "UPI TO LANDLORD", "UPI")
        if dom == 5 and k["emi"]: add(k, d, k["emi"], "debit", "Loan EMI", "EMI", "HDFC LOAN EMI" if k["emi"] > 10000 else "BAJAJ FINSERV EMI", "AutoDebit")
        if dom == 7 and k["sip"]: add(k, d, k["sip"], "debit", "Investments", "Mutual fund SIP", "GROWW SIP", "AutoDebit")
        if dom == 10:
            m, s, lo, hi = M["Bills & Utilities"][0]
            if d.month % 2 == 0: add(k, d, rng.uniform(lo, hi) * (1.6 if d.month in (4, 6) else 1), "debit", "Bills & Utilities", s, m, "UPI")
            m, s, lo, hi = random.choice(M["Bills & Utilities"][1:3]); add(k, d, random.choice([299, 349, 399, 479, 666]), "debit", "Bills & Utilities", s, m, "UPI")
        if dom == 12 and k["account_id"] in ("A1", "A3"): add(k, d, 199, "debit", "Entertainment", "Subscription", "NETFLIX", "Card")
        if dom == 15 and k["account_id"] in ("A1",): add(k, d, 119, "debit", "Entertainment", "Subscription", "SPOTIFY", "Card")
        if dom == 18 and k["account_id"] in ("A1", "A3"): add(k, d, random.choice([999, 1999]), "debit", "Health", "Fitness", "CULT FIT", "Card")
        if dom == 20 and rng.random() < 0.9 and k["account_id"] != "A4": add(k, d, 905, "debit", "Bills & Utilities", "Cooking gas", "INDANE GAS", "UPI")
        if k["kids"] and d.month in (6, 11, 3) and dom == 8: add(k, d, rng.uniform(9000, 18000) * k["kids"] / 1.5, "debit", "Education", "School fees", "SCHOOL FEES", "NetBanking")
        if k["kids"] and dom == 6: add(k, d, 1800 * k["kids"], "debit", "Education", "Tuition", "TUITION CENTRE", "UPI")
        if k["account_id"] in ("A1",) and dom == 2: add(k, d, rng.choice([3000, 5000]), "debit", "Gifts & Family", "Family transfer", "UPI TO AMMA", "UPI")
        # variable daily spending
        lam = {"Food & Dining": 0.9 * k["eat_out"], "Groceries": 0.5 + 0.2 * k["kids"], "Transport": 0.7, "Shopping": 0.12 * k["shop"] * (2.2 if festive else 1),
               "Entertainment": 0.06 * k["eat_out"], "Health": 0.06 + 0.1 * (k["account_id"] == "A5"), "Personal Care": 0.04, "Gifts & Family": 0.05 * (2 if festive else 1)}
        if d.weekday() >= 5: lam["Food & Dining"] *= 1.5; lam["Entertainment"] *= 2
        if dom > 24 and k["salary"]: lam = {c: v * 0.7 for c, v in lam.items()}  # month-end squeeze
        for cat, l in lam.items():
            for _ in range(rng.poisson(l)):
                opts = M[cat]
                if cat == "Transport" and k["account_id"] == "A4": opts = [o for o in opts if "PETROL" in o[0]]
                if cat == "Food & Dining" and k["account_id"] == "A5": opts = [o for o in opts if o[1] in ("Restaurant", "Snacks")]
                m, s, lo, hi = random.choice(opts)
                if m == "MTC BUS PASS" or (cat == "Education" and s == "School fees"): continue
                amt = rng.uniform(lo, hi) ** 1 if lo != hi else lo
                mode = random.choices(["UPI", "Card", "Cash"], [0.78, 0.14, 0.08] if k["account_id"] != "A5" else [0.4, 0.2, 0.4])[0]
                if mode == "Cash": amt = round(amt, -2) or 100; m, s, cat2 = "ATM", "Cash withdrawal", "Cash"
                else: cat2 = cat
                add(k, d, round(amt), "debit", cat2, s, m, mode)
df = pd.DataFrame(rows).sort_values(["account_id", "datetime"]).reset_index(drop=True)
# scale variable spending so each person ends the year roughly where their life suggests
FIXED = {"Rent", "Loan EMI", "Investments", "Income", "Bills & Utilities", "Education"}
target = {"A1": 0.985, "A2": 0.99, "A3": 0.86, "A4": 0.97, "A5": 0.82}
for a in df.account_id.unique():
    m = df.account_id == a
    inc = df[m & (df.direction == "credit")].amount.sum()
    fixed = df[m & (df.direction == "debit") & df.category.isin(FIXED)].amount.sum()
    var = m & (df.direction == "debit") & ~df.category.isin(FIXED)
    f = max(target[a] * inc - fixed, 0.05 * inc) / df[var].amount.sum()
    df.loc[var, "amount"] = (df.loc[var, "amount"] * f).round().clip(lower=10)
    cash = var & (df.category == "Cash"); df.loc[cash, "amount"] = (df.loc[cash, "amount"] / 100).round().clip(lower=5) * 100
df.insert(0, "txn_id", ["T" + str(100000 + i) for i in range(len(df))])
# running balance
bal = {"A1": 25000, "A2": 22000, "A3": 220000, "A4": 18000, "A5": 310000}; b = []
for _, r in df.iterrows():
    bal[r.account_id] += r.amount if r.direction == "credit" else -r.amount; b.append(round(bal[r.account_id], 2))
df["balance_after"] = b
# realistic mess: ~4% uncategorised, a few refunds
idx = df[df.direction == "debit"].sample(frac=0.04, random_state=3).index
df.loc[idx, ["category", "subcategory"]] = ["Uncategorised", ""]
ref = df[(df.merchant.isin(["AMAZON", "FLIPKART", "MYNTRA"]))].sample(12, random_state=4).copy()
ref["direction"] = "credit"; ref["category"] = "Refund"; ref["subcategory"] = "Order refund"; ref["datetime"] += pd.Timedelta(days=5)
ref["txn_id"] = ref["txn_id"] + "R"; ref["narration"] = "REFUND " + ref["merchant"]
df = pd.concat([df, ref]).sort_values(["account_id", "datetime"])
df.to_csv(f"{out}/transactions.csv", index=False)
pd.DataFrame([dict(account_id=a["account_id"], persona=a["persona"], monthly_income_approx_rs=a["salary"] or 17000) for a in accounts]).to_csv(f"{out}/accounts.csv", index=False)
print(len(df), df.groupby("account_id").size().to_dict(), df.groupby("account_id").balance_after.last().round().to_dict())
