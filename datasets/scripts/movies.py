"""Real film catalogue (title/year/language/genres/director) + synthetic viewers, ratings and short reviews."""
import os, sys, random
import numpy as np, pandas as pd
rng = np.random.default_rng(61); random.seed(61)
cat_path, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
M = pd.read_csv(cat_path, sep="|", names=["title", "year", "language", "genres", "director"])
M.insert(0, "movie_id", [f"M{i + 1:03d}" for i in range(len(M))])
G = sorted({g for gs in M.genres for g in gs.split(";")})
LANGS = ["Tamil", "Telugu", "Malayalam", "Kannada", "Hindi", "English", "Korean", "Japanese"]
# synthetic accessibility/watch info (illustrative, NOT real availability)
M["runtime_band"] = [rng.choice(["Under 2h", "2h-2h30", "Over 2h30"], p=[0.25, 0.4, 0.35] if l in ("Tamil", "Telugu", "Hindi", "Kannada") else [0.4, 0.45, 0.15]) for l in M.language]
M["has_songs"] = [l in ("Tamil", "Telugu", "Hindi", "Kannada", "Malayalam") and rng.random() < 0.85 for l in M.language]
M["audio_description_available"] = [rng.random() < (0.55 if l == "English" and y > 2010 else 0.12 if y > 2015 else 0.03) for l, y in zip(M.language, M.year)]
M["dialogue_heavy"] = [any(g in gs for g in ("Drama", "Legal", "Comedy", "Mystery", "Political")) and "Animation" not in gs for gs in M.genres]
quality = rng.normal(3.75, 0.35, len(M)).clip(2.8, 4.7)
# users: hostel/college viewers from many states + general viewers
states = {"Tamil Nadu": ("Tamil", 0.40), "Kerala": ("Malayalam", 0.10), "Andhra Pradesh": ("Telugu", 0.10), "Telangana": ("Telugu", 0.07),
          "Karnataka": ("Kannada", 0.07), "Uttar Pradesh": ("Hindi", 0.08), "Bihar": ("Hindi", 0.05), "Maharashtra": ("Hindi", 0.06), "West Bengal": ("Hindi", 0.04), "Delhi": ("Hindi", 0.03)}
U = []
for i in range(1800):
    st = rng.choice(list(states), p=np.array([v[1] for v in states.values()]) / sum(v[1] for v in states.values()))
    home = states[st][0]
    langs = {home, "English"} | ({"Tamil"} if rng.random() < 0.35 else set()) | ({"Korean"} if rng.random() < 0.12 else set()) | ({"Japanese"} if rng.random() < 0.10 else set()) | ({"Hindi"} if rng.random() < 0.3 else set())
    U.append(dict(user_id=f"U{i + 1:04d}", age_group=rng.choice(["17-20", "21-24", "25-34", "35-50", "50+"], p=[0.35, 0.3, 0.17, 0.12, 0.06]),
                  home_state=st, languages_watched="; ".join(sorted(langs)), is_hosteller=bool(rng.random() < 0.55),
                  uses_screen_reader=bool(rng.random() < 0.03)))
U = pd.DataFrame(U)
taste = rng.normal(0, 0.6, (len(U), len(G)))  # genre affinity
gi = {g: k for k, g in enumerate(G)}
rows = []
for ui, u in U.iterrows():
    langs = set(u.languages_watched.split("; "))
    pool = M[M.language.isin(langs)].index.values
    n = int(min(len(pool), max(5, rng.lognormal(3.0, 0.6))))
    pop = np.array([1 + 3 * (M.year[i] >= 2015) + (quality[i] - 3) for i in pool], float)
    seen = rng.choice(pool, n, replace=False, p=pop / pop.sum())
    for mi in seen:
        aff = np.mean([taste[ui, gi[g]] for g in M.genres[mi].split(";")])
        r = quality[mi] + 0.8 * aff + rng.normal(0, 0.6) - (0.25 if u.uses_screen_reader and not M.audio_description_available[mi] else 0)
        r = float(np.clip(np.round(r * 2) / 2, 0.5, 5))
        rows.append((u.user_id, M.movie_id[mi], r, pd.Timestamp("2023-01-01") + pd.Timedelta(days=int(rng.integers(0, 1060)))))
R = pd.DataFrame(rows, columns=["user_id", "movie_id", "rating", "rated_on"])
# short reviews for ~12% of ratings
aspect = {
    "story": (["The story keeps you hooked till the end.", "Brilliant screenplay, no dull moments.", "A simple story told with a lot of heart."],
              ["The story is predictable.", "Second half drags a lot.", "Too many subplots, lost track midway."]),
    "acting": (["The lead performance is outstanding.", "Every actor fits the role perfectly.", "Supporting cast steals the show."],
               ["Acting felt over the top.", "The lead looked uninterested.", "Weak performances from the side characters."]),
    "music": (["Songs and background score are fantastic.", "The BGM gives goosebumps.", "Music elevates every scene."],
              ["Songs break the flow.", "Background score is too loud.", "Forgettable music."]),
    "visuals": (["Gorgeous cinematography.", "Visually stunning on a big screen.", "Great action choreography."],
                ["VFX looks cheap.", "Too dark to see what is happening in many scenes.", "Action scenes are messy."]),
    "length": (["Crisp runtime, not a minute wasted.", "Feels short even though it is long."], ["Could have been 30 minutes shorter.", "Too long for a weekday watch."]),
    "access": (["Easy to follow just by listening, dialogues carry the story.", "Audio description made it easy to enjoy."],
               ["Hard to follow without seeing the screen, lots of silent visual scenes.", "Subtitles were out of sync."]),
}
reviews = []
for _, r in R.sample(frac=0.12, random_state=3).iterrows():
    pos = r.rating >= 3.5; k = rng.integers(1, 4)
    keys = rng.choice([a for a in aspect if a != "access" or rng.random() < 0.15], k, replace=False)
    parts = [random.choice(aspect[a][0 if (pos if rng.random() < 0.8 else not pos) else 1]) for a in keys]
    opener = random.choice(["Must watch!", "Loved it.", "Worth it.", "Good one."] if r.rating >= 4 else ["Okay-ish.", "One-time watch.", "Mixed feelings."] if r.rating >= 2.5 else ["Disappointed.", "Skip it.", "Not for me."])
    reviews.append(dict(user_id=r.user_id, movie_id=r.movie_id, rating=r.rating, review_text=" ".join([opener] + parts),
                        review_language=rng.choice(["English", "Tanglish"], p=[0.85, 0.15])))
Rv = pd.DataFrame(reviews)
tang = Rv.review_language == "Tanglish"
Rv.loc[tang, "review_text"] = Rv.loc[tang].apply(lambda x: ("Semma padam! " if x.rating >= 4 else "Paakalaam. " if x.rating >= 2.5 else "Mokka padam. ") + x.review_text.split(" ", 1)[-1], axis=1)
stats = R.groupby("movie_id").rating.agg(avg_user_rating="mean", num_ratings="count").round(2).reset_index()
M = M.merge(stats, on="movie_id", how="left")
M["num_ratings"] = M.num_ratings.astype("Int64")
M.to_csv(f"{out}/movies.csv", index=False); U.to_csv(f"{out}/users.csv", index=False)
R.sort_values(["user_id", "rated_on"]).to_csv(f"{out}/ratings.csv", index=False); Rv.to_csv(f"{out}/reviews.csv", index=False)
print(len(M), "movies", len(U), "users", len(R), "ratings", len(Rv), "reviews; min ratings/movie", M.num_ratings.min())
