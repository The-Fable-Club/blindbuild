"""IPL ball-by-ball from Cricsheet (ODC-By) -> deliveries.csv, matches.csv, match_players.csv"""
import csv, glob, os, sys
import pandas as pd
raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
d = pd.read_csv(f"{raw}/all_matches.csv", dtype=str)
d = d.rename(columns={"ball": "over_ball", "striker": "batter", "non_striker": "non_striker"})
d["over"] = d["over_ball"].str.split(".").str[0].astype(int) + 1
d["ball_in_over"] = d["over_ball"].str.split(".").str[1].astype(int)
for c in ["runs_off_bat", "extras", "wides", "noballs", "byes", "legbyes", "penalty"]:
    d[c] = pd.to_numeric(d[c]).fillna(0).astype(int)
d["total_runs"] = d["runs_off_bat"] + d["extras"]
d["is_wicket"] = d["player_dismissed"].notna().astype(int)
cols = ["match_id", "season", "start_date", "venue", "innings", "over", "ball_in_over", "batting_team", "bowling_team",
        "batter", "non_striker", "bowler", "runs_off_bat", "extras", "total_runs", "wides", "noballs", "byes", "legbyes", "penalty",
        "is_wicket", "wicket_type", "player_dismissed", "fielder_1"]
d = d[cols].rename(columns={"start_date": "date", "fielder_1": "fielder"})
d.to_csv(f"{out}/deliveries.csv", index=False)

matches, players = [], []
for f in sorted(glob.glob(f"{raw}/*_info.csv")):
    mid = os.path.basename(f).split("_")[0]
    m = {"match_id": mid, "team1": None, "team2": None, "umpires": []}
    for row in csv.reader(open(f)):
        if len(row) < 3 or row[0] != "info": continue
        k, v = row[1], row[2:]
        if k == "team": m["team1" if m["team1"] is None else "team2"] = v[0]
        elif k == "player": players.append({"match_id": mid, "team": v[0], "player": v[1]})
        elif k in ("season", "venue", "city", "toss_winner", "toss_decision", "player_of_match", "winner", "winner_runs",
                   "winner_wickets", "match_number", "stage", "method", "outcome", "eliminator"):
            m[k] = v[0]
        elif k == "date" and "date" not in m: m["date"] = v[0].replace("/", "-")
    m.pop("umpires")
    matches.append(m)
M = pd.DataFrame(matches)
M["result"] = M.apply(lambda r: f"won by {r['winner_runs']} runs" if pd.notna(r.get("winner_runs")) else (f"won by {r['winner_wickets']} wickets" if pd.notna(r.get("winner_wickets")) else (r.get("outcome") or "")), axis=1)
keep = ["match_id", "season", "date", "match_number", "stage", "venue", "city", "team1", "team2", "toss_winner", "toss_decision",
        "winner", "result", "winner_runs", "winner_wickets", "method", "player_of_match"]
M = M[[c for c in keep if c in M.columns]].sort_values("date")
M.to_csv(f"{out}/matches.csv", index=False)
pd.DataFrame(players).to_csv(f"{out}/match_players.csv", index=False)
print(len(d), "deliveries", len(M), "matches", M["season"].min(), M["season"].max())
