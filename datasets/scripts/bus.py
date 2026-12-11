"""Synthetic GTFS-style city bus network over real Chennai localities, with accessibility flags, multilingual stop names and hourly boardings."""
import os, sys, math
import numpy as np, pandas as pd
rng = np.random.default_rng(71)
weather_csv, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
S = """BWY|Broadway (Parrys)|பிராட்வே|ब्रॉडवे|13.0905|80.2860|Parrys Corner, High Court
CEN|Chennai Central|சென்ட்ரல்|चेन्नई सेंट्रल|13.0827|80.2757|Central Railway Station, Ripon Building
EGM|Egmore|எழும்பூர்|एग्मोर|13.0732|80.2609|Egmore Railway Station, Government Museum
PUR|Purasawalkam|புரசைவாக்கம்|पुरसवाक्कम|13.0880|80.2550|Purasawalkam High Road shops
KPK|Kilpauk|கீழ்ப்பாக்கம்|किलपॉक|13.0820|80.2410|Kilpauk Medical College
AMJ|Aminjikarai|அமைந்தகரை|अमिंजिकरई|13.0730|80.2240|Ampa Skywalk mall
ARB|Arumbakkam|அரும்பாக்கம்|अरुम्बक्कम|13.0730|80.2100|Arumbakkam Metro
ANR|Anna Nagar (Thirumangalam)|அண்ணா நகர்|अन्ना नगर|13.0860|80.2050|Anna Nagar Tower Park
KOY|Koyambedu (CMBT)|கோயம்பேடு|कोयंबेडु|13.0690|80.1950|Mofussil Bus Terminus, vegetable market
VDP|Vadapalani|வடபழனி|वडपलनी|13.0500|80.2121|Vadapalani Murugan Temple, Forum Mall
ASN|Ashok Nagar|அசோக் நகர்|अशोक नगर|13.0350|80.2110|Ashok Pillar
EKT|Ekkattuthangal|ஈக்காட்டுதாங்கல்|एक्काट्टुतांगल|13.0230|80.2050|Olympia Tech Park
GDY|Guindy|கிண்டி|गिंडी|13.0067|80.2206|Guindy Railway Station, Children's Park
SDP|Saidapet|சைதாப்பேட்டை|सैदापेट|13.0213|80.2231|Saidapet Court
TNG|T. Nagar (Panagal Park)|தி. நகர்|टी. नगर|13.0418|80.2341|Pondy Bazaar, Ranganathan Street
TYN|Teynampet|தேனாம்பேட்டை|तेनाम्पेट|13.0390|80.2490|Teynampet Metro, DMS
GEM|Gemini (Anna Flyover)|ஜெமினி|जेमिनी|13.0530|80.2500|US Consulate
TLT|Thousand Lights|ஆயிரம் விளக்கு|थाउज़ेंड लाइट्स|13.0590|80.2560|Thousand Lights Mosque
LIC|LIC Building|எல்ஐசி|एलआईसी बिल्डिंग|13.0640|80.2640|LIC Building, Anna Salai
NGM|Nungambakkam|நுங்கம்பாக்கம்|नुंगमबक्कम|13.0600|80.2420|Valluvar Kottam
KDM|Kodambakkam|கோடம்பாக்கம்|कोडम्बक्कम|13.0520|80.2260|Kodambakkam Railway Station
KKN|K.K. Nagar|கே.கே. நகர்|के.के. नगर|13.0410|80.1990|K.K. Nagar bus depot
TPL|Triplicane|திருவல்லிக்கேணி|ट्रिप्लिकेन|13.0580|80.2760|Parthasarathy Temple
CPK|Chepauk|சேப்பாக்கம்|चेपॉक|13.0630|80.2800|MA Chidambaram Stadium
MRN|Marina Beach (Lighthouse)|மெரினா கடற்கரை|मरीना बीच|13.0390|80.2790|Lighthouse, Marina Beach
MYL|Mylapore (Luz)|மயிலாப்பூர்|मायलापुर|13.0330|80.2680|Kapaleeshwarar Temple
MDV|Mandaveli|மந்தைவெளி|मंदावेली|13.0250|80.2650|Mandaveli bus terminus
KTP|Kotturpuram|கோட்டூர்புரம்|कोट्टूरपुरम|13.0170|80.2420|Anna Centenary Library
GMP|Gandhi Mandapam|காந்தி மண்டபம்|गांधी मंडपम|13.0100|80.2420|Gandhi Mandapam, IIT Madras gate
ADY|Adyar|அடையாறு|अड्यार|13.0063|80.2574|Adyar Depot, Adyar Bridge
BSN|Besant Nagar|பெசன்ட் நகர்|बेसेंट नगर|13.0002|80.2668|Elliot's Beach, Ashtalakshmi Temple
TVM|Thiruvanmiyur|திருவான்மியூர்|तिरुवनमियूर|12.9830|80.2594|Thiruvanmiyur bus terminus
TRM|Taramani|தரமணி|तरमणी|12.9860|80.2440|Tidel Park
VLC|Velachery|வேளச்சேரி|वेलाचेरी|12.9790|80.2180|Phoenix Marketcity, Velachery MRTS
PRG|Perungudi|பெருங்குடி|पेरुंगुडी|12.9650|80.2460|Perungudi toll, OMR
TRP|Thoraipakkam|துரைப்பாக்கம்|तोरईपक्कम|12.9400|80.2340|Thoraipakkam, OMR
SHN|Sholinganallur|சோழிங்கநல்லூர்|शोलिंगनल्लूर|12.9010|80.2279|Sholinganallur Junction, ELCOT IT park
SRS|Siruseri|சிறுசேரி|सिरुसेरी|12.8270|80.2190|SIPCOT IT Park
KLB|Kelambakkam|கேளம்பாக்கம்|केलम्बक्कम|12.7900|80.2200|Kelambakkam bus stand
NLK|Neelankarai|நீலாங்கரை|नीलांकरई|12.9490|80.2590|Neelankarai, ECR
KVL|Kovalam|கோவளம்|कोवलम|12.7900|80.2520|Kovalam Beach
MDK|Medavakkam|மேடவாக்கம்|मेडवक्कम|12.9200|80.1920|Medavakkam Junction
TBM|Tambaram|தாம்பரம்|तांबरम|12.9249|80.1000|Tambaram Railway Station, bus stand
CMP|Chromepet|குரோம்பேட்டை|क्रोमपेट|12.9516|80.1462|Chromepet Railway Station, MIT
PLV|Pallavaram|பல்லாவரம்|पल्लावरम|12.9675|80.1491|Pallavaram Friday market
APT|Airport (Meenambakkam)|விமான நிலையம்|एयरपोर्ट|12.9941|80.1709|Chennai International Airport
ALD|Alandur|ஆலந்தூர்|आलंदूर|13.0040|80.2010|Alandur Metro interchange
POR|Porur|போரூர்|पोरूर|13.0350|80.1580|Porur Junction, Sri Ramachandra Hospital
VLS|Valasaravakkam|வளசரவாக்கம்|वलसरवक्कम|13.0400|80.1750|Arcot Road, Valasaravakkam
PNM|Poonamallee|பூந்தமல்லி|पूनमल्ली|13.0480|80.0940|Poonamallee bus depot
MDR|Maduravoyal|மதுரவாயல்|मदुरवोयल|13.0650|80.1650|Maduravoyal bypass
AMB|Ambattur Estate|அம்பத்தூர்|अम्बत्तूर|13.0980|80.1620|Ambattur Industrial Estate
AVD|Avadi|ஆவடி|आवडी|13.1150|80.1010|Avadi bus terminus
PAD|Padi|பாடி|पाडी|13.0950|80.1850|Padi flyover, TVS Lucas
VLV|Villivakkam|வில்லிவாக்கம்|विल्लिवक्कम|13.1080|80.2050|Villivakkam Railway Station
KLT|Kolathur|கொளத்தூர்|कोलत्तूर|13.1230|80.2120|Kolathur market
PRB|Perambur|பெரம்பூர்|पेरम्बूर|13.1150|80.2330|Perambur Railway Station, ICF
MDH|Madhavaram|மாதவரம்|माधवरम|13.1480|80.2310|Madhavaram Mofussil bus stand
VYS|Vyasarpadi|வியாசர்பாடி|व्यासरपाडी|13.1170|80.2560|Vyasarpadi Jeeva station
WMP|Washermanpet|வண்ணாரப்பேட்டை|वाशरमैनपेट|13.1130|80.2890|Washermanpet Metro
RYP|Royapuram|ராயபுரம்|रायपुरम|13.1140|80.2950|Royapuram fishing harbour
TDP|Tondiarpet|தண்டையார்பேட்டை|तोंडियारपेट|13.1260|80.2880|Tondiarpet
TVT|Thiruvottiyur|திருவொற்றியூர்|तिरुवोट्टियूर|13.1650|80.3000|Thiyagaraja Temple
ENR|Ennore|எண்ணூர்|एन्नोर|13.2140|80.3200|Ennore Port road"""
stops = pd.DataFrame([l.split("|") for l in S.splitlines()], columns=["stop_id", "stop_name", "stop_name_tamil", "stop_name_hindi", "lat", "lon", "landmark"])
stops[["lat", "lon"]] = stops[["lat", "lon"]].astype(float)
metro = {"CEN", "EGM", "KPK", "AMJ", "ARB", "ANR", "KOY", "VDP", "ASN", "EKT", "GDY", "SDP", "TYN", "GEM", "TLT", "LIC", "ALD", "APT", "WMP", "TDP", "TVT", "NGM", "KKN"}
major = {"BWY", "CEN", "KOY", "TBM", "VDP", "TNG", "ADY", "TVM", "GDY", "VLC", "SHN", "AVD", "PRB", "MDH", "APT", "MYL", "EGM"}
stops["metro_interchange"] = stops.stop_id.isin(metro)
stops["shelter"] = [rng.random() < (0.9 if s in major else 0.55) for s in stops.stop_id]
stops["step_free_access"] = [rng.random() < (0.75 if s in metro or s in major else 0.3) for s in stops.stop_id]
stops["ramp_to_bus_bay"] = stops.step_free_access & (rng.random(len(stops)) < 0.7)
stops["tactile_paving"] = [rng.random() < (0.5 if s in metro else 0.1) for s in stops.stop_id]
stops["audio_announcements"] = [s in major and rng.random() < 0.6 for s in stops.stop_id]
stops["typical_crowding"] = [rng.choice(["High", "Medium", "Low"], p=[0.7, 0.25, 0.05] if s in major else [0.25, 0.5, 0.25]) for s in stops.stop_id]
routes = [("1A", "Broadway - Tambaram via Anna Salai", "BWY CEN LIC TLT GEM TYN SDP GDY ALD APT PLV CMP TBM", 8),
          ("2B", "Broadway - Thiruvanmiyur via Marina", "BWY CPK TPL MRN MYL MDV ADY TVM", 12), ("3C", "Central - Koyambedu via Kilpauk", "CEN EGM PUR KPK AMJ ARB KOY", 10),
          ("4D", "Koyambedu - Tambaram via Porur", "KOY VLS POR PLV CMP TBM", 15), ("5E", "T. Nagar - Velachery", "TNG SDP GDY VLC", 10),
          ("6F", "Velachery - Siruseri via OMR", "VLC TRM PRG TRP SHN SRS", 12), ("7G", "Adyar - Kelambakkam via OMR", "ADY TVM PRG TRP SHN SRS KLB", 15),
          ("8H", "Thiruvanmiyur - Kovalam via ECR", "TVM NLK KVL", 25), ("9J", "Broadway - Avadi via Padi", "BWY CEN PUR VLV PAD AMB AVD", 12),
          ("10K", "Broadway - Ennore via Thiruvottiyur", "BWY RYP WMP TDP TVT ENR", 15), ("11L", "Perambur - Guindy via Vadapalani", "PRB VLV ANR ARB VDP ASN EKT GDY", 15),
          ("12M", "Madhavaram - T. Nagar", "MDH PRB PUR EGM NGM TNG", 15), ("13N", "Poonamallee - Broadway", "PNM MDR KOY ARB AMJ KPK EGM CEN BWY", 12),
          ("14P", "Tambaram - Thiruvanmiyur via Velachery", "TBM MDK VLC TRM TVM", 15), ("15Q", "Airport - Koyambedu", "APT ALD EKT ASN VDP KOY", 20),
          ("16R", "Vadapalani - Besant Nagar", "VDP KDM TNG TYN MYL MDV ADY BSN", 12), ("17S", "K.K. Nagar - Egmore", "KKN ASN KDM NGM EGM", 20),
          ("18T", "Central - Velachery via Kotturpuram", "CEN LIC TYN KTP GMP TRM VLC", 15), ("19V", "Avadi - Tambaram via Porur", "AVD PNM POR PLV TBM", 20),
          ("20W", "Thiruvottiyur - Koyambedu", "TVT TDP VYS PRB KLT VLV ANR KOY", 15), ("21X", "Medavakkam - Sholinganallur", "MDK SHN", 20),
          ("22Y", "Besant Nagar - Broadway", "BSN ADY MDV MYL MRN CPK BWY", 15)]
R = pd.DataFrame([dict(route_id=r, route_name=n, stops=s, base_headway_min=h,
                       low_floor_share=round(float(rng.choice([0.1, 0.2, 0.35, 0.5, 0.7])), 2), fare_ordinary_rs=int(5 + 2 * len(s.split())),
                       ac_service=bool(r in ("6F", "7G", "15Q"))) for r, n, s, h in routes])
pos = stops.set_index("stop_id")[["lat", "lon"]]
def km(a, b):
    (la1, lo1), (la2, lo2) = pos.loc[a], pos.loc[b]
    return 1.3 * 6371 * 2 * math.asin(math.sqrt(math.sin(math.radians(la2 - la1) / 2) ** 2 + math.cos(math.radians(la1)) * math.cos(math.radians(la2)) * math.sin(math.radians(lo2 - lo1) / 2) ** 2))
trips, st = [], []
for _, r in R.iterrows():
    seq = r.stops.split()
    for direction, s in ((0, seq), (1, seq[::-1])):
        for service in ("Weekday", "Weekend"):
            t = 5 * 60 + int(rng.integers(0, 10)); n = 0
            while t < 23 * 60:
                peak = 8 * 60 <= t <= 10 * 60 + 30 or 17 * 60 <= t <= 20 * 60
                tid = f"{r.route_id}-{'UP' if direction == 0 else 'DN'}-{service[:2].upper()}-{n:03d}"
                low = bool(rng.random() < r.low_floor_share)
                trips.append(dict(trip_id=tid, route_id=r.route_id, direction="Up" if direction == 0 else "Down", service_day=service, low_floor_bus=low))
                cur = t
                for j, sid in enumerate(s):
                    if j: cur += km(s[j - 1], sid) / ((13 if peak and service == "Weekday" else 20) / 60) + 0.7
                    st.append((tid, j + 1, sid, f"{int(cur) // 60:02d}:{int(cur) % 60:02d}"))
                h = r.base_headway_min * (0.7 if peak and service == "Weekday" else 1.0) * (1.4 if service == "Weekend" else 1)
                t += int(h + rng.integers(-2, 3)); n += 1
T = pd.DataFrame(trips); ST = pd.DataFrame(st, columns=["trip_id", "stop_sequence", "stop_id", "scheduled_time"])
# hourly boardings per stop, 1 Sep - 30 Nov 2025, reacting to the REAL Chennai daily rainfall
W = pd.read_csv(weather_csv, parse_dates=["date"]).set_index("date").precipitation_sum
served = ST.stop_id.value_counts()
rows = []
prof_wd = np.array([0, 0, 0, 0, 0, 0.3, 0.8, 1.6, 2.6, 2.2, 1.3, 1.0, 1.0, 1.0, 1.0, 1.1, 1.5, 2.3, 2.6, 2.0, 1.3, 0.8, 0.5, 0.2])
prof_we = np.array([0, 0, 0, 0, 0, 0.2, 0.5, 0.8, 1.0, 1.2, 1.3, 1.3, 1.2, 1.1, 1.1, 1.2, 1.4, 1.6, 1.7, 1.6, 1.3, 0.9, 0.5, 0.2])
for d in pd.date_range("2025-09-01", "2025-11-30"):
    rain = float(W.get(d, 0)); wk = d.weekday() >= 5
    fest = d in (pd.Timestamp("2025-10-01"), pd.Timestamp("2025-10-20"))  # Ayudha Puja, Deepavali
    for _, sp in stops.iterrows():
        base = 30 * (3 if sp.stop_id in major else 1) * (served.get(sp.stop_id, 1) / served.mean()) ** 0.5
        if sp.stop_id in ("MRN", "BSN", "KVL") and wk: base *= 1.8
        if sp.stop_id in ("SHN", "SRS", "TRM", "PRG", "TRP", "EKT") and wk: base *= 0.45
        for h in range(5, 24):
            lam = base * (prof_we if wk else prof_wd)[h] * (0.55 if fest else 1) * (1 - min(rain, 120) / 260) * (0.6 if rain > 60 and sp.stop_id in ("MRN", "BSN", "KVL") else 1)
            rows.append((d.date(), sp.stop_id, h, int(rng.poisson(max(lam, 0.1))), round(rain, 1)))
B = pd.DataFrame(rows, columns=["date", "stop_id", "hour", "boardings", "chennai_rain_mm_that_day"])
stops.to_csv(f"{out}/stops.csv", index=False); R.to_csv(f"{out}/routes.csv", index=False); T.to_csv(f"{out}/trips.csv", index=False)
ST.to_csv(f"{out}/stop_times.csv", index=False); B.to_csv(f"{out}/hourly_boardings.csv", index=False)
print(len(stops), "stops", len(R), "routes", len(T), "trips", len(ST), "stop_times", len(B), "boarding rows")
