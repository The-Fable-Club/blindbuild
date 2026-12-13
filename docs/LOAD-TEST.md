# Load test and event-day checklist

Two parts:

1. **Load test** (about 30 minutes, before the event). It checks the site holds up when every team is online at once.
2. **On the day.** Things to have ready during the event.

## Why this test exists

During a draw, every team's laptops ask the site for their brief every few seconds. The database is on Supabase's free plan, which caps how many connections can be open at once. An earlier version of the site kept connections open after each request, so a sudden burst filled that cap, and the site returned errors to everyone until they cleared. That is fixed: each request now opens a connection and closes it straight away. This test confirms the fix under realistic load.

> **Never run this against the live site** (`blindbuild.thefableclub.com` or `blindbuild-nine.vercel.app`). It can take the real site down for everyone. The script refuses those addresses; don't work around that. Everything below uses a separate preview copy and a separate test database.

## What you need

- Access to the club's Supabase organisation, to create one extra free project.
- The Vercel CLI, logged in to the club's team (`vercel login`), and a copy of this repo with `npm install` done.
- Node 18 or newer.

## 1. Create a test database

1. In Supabase, create a new project (any name, e.g. `blindbuild-loadtest`), on the free plan, in **Northeast Asia (Tokyo)**. That is the same region as the real database, so the timings match.
2. Open **Connect**, choose **Transaction pooler**, and copy the connection string. It ends in `:6543/postgres`. Put the database password into it.
3. In **Project Settings → API**, make sure `blindbuild` is **not** listed under exposed schemas (it won't be by default).

Below, `TEST_DB_URL` means that connection string. Treat it like a password: don't paste it in chats or commit it.

## 2. Load the site's tables into it

From the repo folder (Git Bash or any shell; for PowerShell use `$env:DATABASE_URL="..."` instead):

```bash
DATABASE_URL="TEST_DB_URL" node scripts/setup.mjs migrate
DATABASE_URL="TEST_DB_URL" node scripts/setup.mjs combos
DATABASE_URL="TEST_DB_URL" node scripts/setup.mjs test-team     # prints the TEST team password
DATABASE_URL="TEST_DB_URL" node scripts/setup.mjs admin loadtest  # prints an admin password
```

Write down both printed passwords. They exist only in the test database.

> The `DATABASE_URL=` prefix makes these commands use the test database, not the one in `.env.local`. Double-check it's there on every line.

## 3. Deploy a preview copy pointed at the test database

```bash
vercel deploy --scope the-fable-club -e DATABASE_URL="TEST_DB_URL" -e SESSION_SECRET="any-long-random-string"
```

This makes a **preview** deployment (no `--prod`), so the live site is untouched. The `-e` values apply to this one deployment only. The command prints a URL like `https://blindbuild-xxxx-the-fable-club.vercel.app`; that's `PREVIEW_URL` below.

Open `PREVIEW_URL` in a browser.

- **If it asks you to log in to Vercel,** previews are protected. In the Vercel project, go to **Settings → Deployment Protection** and turn protection off for previews for the duration of the test, then turn it back on afterwards.
- **If it shows the site with a "Demo mode" box in the corner,** the `-e DATABASE_URL` didn't take. Redo step 3.

Log in once with Team ID `TEST` and the password from step 2, to check it works.

## 4. Run the test

```bash
node scripts/load-test.mjs PREVIEW_URL TEST <test-team-password> loadtest <admin-password>
```

It takes about 7 minutes and prints one line per phase:

| Phase | What it simulates | Pass if |
| --- | --- | --- |
| Draw | 120 laptops asking for their brief every 3 s, for 3 minutes | under 0.5% errors, 95% of requests under 1.5 s |
| Burst | 150 requests at the same instant | under 1% errors, 95% under 4 s |
| Admin | 5 admin dashboards refreshing every 5 s, for 1 minute | under 0.5% errors, 95% under 1.5 s |
| Fresh login | a new login 2 minutes after the test | it works |

While it runs, open the test project's Supabase dashboard (**Reports → Database**, or the pooler's client-connection graph). Connections should go up during the test and fall back towards zero within a minute or two afterwards.

**Send back:** the printed output, plus a screenshot of the connection graph.

## 5. If it fails

- **Errors with status 500 that don't stop after the test:** connections are being held open. Note which phase it started in, then restart the test project (Supabase → **Settings → General → Restart project**) and tell the developers. Don't try it on the live site.
- **Login fails with 401 and an HTML page:** the preview is behind Deployment Protection (see step 3).
- **Slow but no errors** (p95 over the limit): note the numbers. It's usable, but worth a look.

## 6. Clean up

1. Delete the preview deployment: `vercel remove PREVIEW_URL --scope the-fable-club` (answer yes).
2. If you turned Deployment Protection off, turn it back on.
3. Delete the test Supabase project (**Settings → General → Delete project**).

---

## On the day

- **Keep the Supabase dashboard open during the draw** (one organiser, on a laptop, logged in to the real project). If the site starts showing "Something went wrong" to everyone, **Database → Restart**, or restarting the connection pooler, clears stuck connections in about a minute. Tell the room "one minute" and wait; spins already made are saved.
- **Change the admin password before the draw.** The admin page → **Admins** tab → enter `admin` and a new password. Anyone who guesses the admin login can reset teams or release twists.
- **USB backup for datasets.** Keep the bundle of all 12 dataset zips (about 37 MB) on a few USB sticks, in case the venue Wi-Fi struggles. Each brief page links its own zip, so teams only need theirs.
- **If the event date or time moves,** change the submission deadline on the admin page (Submission deadline → **Change**). The build clock and timeline follow the time of day on their own.
- **Don't load-test or "stress check" the live site on the day.** Watch the admin page instead: it shows who has spun, who has submitted and who has seen their twist.
