import sys, pandas as pd
src, dst = sys.argv[1], sys.argv[2]
COLS = ["date","train_no","train_name","train_type","seq","station_code","halts_here","sch_arrival","sch_arrival_date","sch_departure","sch_departure_date","act_arrival","act_arrival_date","act_departure","act_departure_date","delay_arrival_min","delay_departure_min","platform","distance_km","lat","lng","departed","reported","reported_at"]
try:
    hdr = open(src).readline().startswith("date,train_no")
    d = pd.read_csv(src, dtype=str) if hdr else pd.read_csv(src, header=None, names=COLS, dtype=str)
except Exception as e:
    open(dst + ".err", "w").write(str(e)); sys.exit(0)
d = d[(d.date >= "2025-09-01") & (d.halts_here == "1")]
d.to_csv(dst, index=False)
