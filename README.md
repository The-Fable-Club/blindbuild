# Blind Build spin portal

The spin portal for **Blind Build**, The Fable Club's 6-hour AI build competition (20 December 2026, online, VIT Chennai). Planned home: `blindbuild.thefableclub.com`.

Teams log in, pull a lever and get a random brief (**dataset + target user + format**). After the Round 1 submission deadline (12:30 PM), organisers release a **Snowball twist** at 12:45 PM, and each team opens an envelope to reveal it. Teams submit on the site. Admins see everything on `/admin`.

## Pages

| Path | Who | What |
|---|---|---|
| `/` | everyone | Landing page: night hero with a static slot machine, buttons to spin / brief, then a scroll-driven explainer (GSAP ScrollTrigger + Lenis): draw, brief, day, Snowball twist, rules and submission, ending in the login button |
| `/login` | everyone | Team login (Team ID + password from the check-in card) or admin login |
| `/spin` | team | Short rules, then the slot machine at night. Pulling the lever plays the sleigh sequence (focus, the sleigh shrinks away behind the moon, comes back and drops one present into the machine, then the reels settle; a Christmas bells clip, see public/sounds/CREDITS.md, which you can mute). 2 tries; a respin throws the first brief away and is final |
| `/brief` | team | Brief cards, build clock with a burning candle (runs in the browser, 9:30 AM to the deadline), Snowball twist envelope (seal, flap, the letter slides out), Christmas art on the brief cards, submission form with the stocking, timeline, judging |
| `/admin` | admin | Open/pause/close the draw, release Snowball twists (all or selected), team list with actions, submissions + CSV, brief editor, add walk-in teams, Contingency tab (troubleshooting steps) |

Admins clicking **View as team** see the team pages as the `TEST` team. Its spins never take a brief away from real teams, and it can be reset.

## How the draw works

- `db/combos.json` holds 30 pre-made briefs across 12 datasets (dataset, user, format, twist; the twist is stored as `curveball`, the format as `mission`). Each user appears only once.
- The 12 dataset zips are in `public/datasets/`, and each brief links to its zip. See `datasets/README.md` for what each one contains and how to rebuild them. Edit `scripts/make-combos.mjs` and rerun it, or edit briefs on `/admin` on the day.
- A spin hands the team a random brief that no other team holds. Spins run one at a time behind a Postgres advisory lock, and a unique index backs this up, so two teams can't get the same brief.
- On a respin, the first brief goes back into the pool for other teams, but never back to the same team.
- **Close draw** locks every team on whatever it currently holds.
- The Snowball twist is already part of each brief. The text only leaves the server once the admin releases it and the team opens its envelope.

## Polling (database load)

Pages poll one cheap endpoint (`/api/me` is a single query). The build clock runs in the browser, so `/brief` checks the server only every 5 min, or every 30 s from 12:30 PM until that team's twist is released. While waiting for the draw to open, `/spin` doesn't poll `/api/me` at all: it asks `/api/draw` (two booleans, public, cached by the CDN for a few seconds) about every 10 s, and fetches the team view once when the draw opens. Once spun it checks every 60 s, and not at all once locked. Admin polls every 10 s. Every timer is jittered (±25%) so laptops that loaded together drift apart. Hidden tabs don't poll; focus refetches at most once per 10 s. Search and filters on `/admin` are client-side.

## Demo mode

With no `DATABASE_URL`, the app runs on PGlite (`./.data` locally, `/tmp` on Vercel, where it can reset at any time) and shows a "Demo mode" note with the test logins. Setting `DATABASE_URL` and redeploying switches to the real database and hides the note.

## Local development

```bash
npm install
npm run dev          # http://localhost:3000
```

Without `DATABASE_URL`, the app runs on **PGlite** (real Postgres in wasm, stored in `./.data`) and seeds itself:

- admin: `admin` / `admin`
- teams `BB-01`, `BB-02`, `BB-03`, password `snow`
- `TEST` team (used by "View as team")

To start fresh, stop the server and delete `.data/`.

## Production (events database, `blindbuild` schema)

1. In `.env.local` (and on Vercel) set:
   - `DATABASE_URL`: the Postgres connection string of the **events** Supabase project. Use the Session pooler or Transaction pooler URI, with special characters in the password percent-encoded.
   - `SESSION_SECRET`: generate with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`
2. Run:
   ```bash
   node scripts/setup.mjs migrate          # creates schema blindbuild (RLS on, no public access)
   node scripts/setup.mjs combos           # loads the 30 briefs (into an empty table)
   node scripts/setup.mjs combos --replace # swaps out briefs already loaded (refused once a real team has spun)
   node scripts/setup.mjs formats          # later: copy edited formats from db/combos.json into the database
   node scripts/setup.mjs admin <name>     # one per organiser; prints the password
   node scripts/setup.mjs test-team
   node scripts/setup.mjs teams teams.csv  # lines: id,name,member1;member2;member3
   ```
   `teams` writes `credentials/cards-*.html` (print it and cut along the dashes) and a CSV. This folder is gitignored, and the passwords are shown only once. To replace a password, use **New password** on the admin page.

The app also applies pending migrations on its first request, so `migrate` is mostly for the first setup.

All data goes through the Next.js server with the database connection string. The browser never talks to Supabase, and the schema is not exposed to the public API keys.

## Day-of checklist

- 9:00: teams log in and accept the rules (the lever stays locked).
- 9:00–9:30: **Open spinning** on `/admin`.
- About 9:30: **Close draw** (locks unused respins). The build clock needs no start: it counts to the deadline (3:30 PM, changeable on `/admin`).
- 12:30 PM: Round 1 GitHub submission deadline.
- 12:45 PM: **Release to all** (or by selected rows) to reveal the Snowball twists.
- 3:30 PM: submissions close automatically (change the deadline on `/admin`; **+10 min** per team for emergencies), followed by Round 2 final evaluations (4:00–5:00 PM) and results (after 6:00 PM).
- Fallback: **Spin for team** on a team row if someone can't log in.
