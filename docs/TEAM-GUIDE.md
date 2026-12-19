# Blind Build site: guide for the organising team

The site runs the Blind Build draw on 20 December (online). Teams spin for their brief on it, get their Snowball twist, and submit their project. Organisers run all of it from one admin page.

**Site:** https://blindbuild.thefableclub.com

> **Right now it's in demo mode.** No real database is connected yet, so data can reset at any time. Try it freely:
> - Admin: `admin` / `admin`
> - Teams: `BB-01`, `BB-02`, `BB-03`, password `snow`
>
> Real logins and the final briefs come once the database is set up.

---

## What a team sees

1. **Home page.** A night-time hero with the slot machine, then a scroll-through explainer: the draw, the brief, the day, the Snowball twist, the rules and what to submit. "Spin for your brief" and "Pull the lever" both lead to login.
2. **Login.** The Team ID and password are shared with each team by the organisers. Several laptops can be logged in to the same team. A snowman beside the form shuts its eyes while you type the password and shakes its head at a wrong one.
3. **Rules.** Eleven short rules, including: one device spins per team. The team taps "We're in".
4. **Spin.** The lever stays locked until an organiser opens spinning. Pulling it dims the page and a sleigh flies off to the moon with bells ringing, then comes back over the machine and drops a present in. The three reels show the brief once it lands:
   - **Dataset**: the data they must build on
   - **User**: who they build for
   - **Format**: what the product must do

   They can **keep** the brief or use their **one respin**. Respinning throws the first brief away for good, and the second one is final. The speaker button in the header mutes the sound.
5. **Brief page.** This is the team's home for the day:
   - their dataset, user and format, with the dataset download link
   - a **build clock** that counts down from 9:30 AM to the 3:30 PM deadline on its own, with a candle that burns down beside it
   - the **Snowball twist** envelope, sealed until we release it; then it starts to glow and wiggle, and they break the seal to slide the letter out
   - the **submission form**: public GitHub link, a live deployment link, and a note under 100 words. They can edit it until the deadline, and it locks at 3:30 PM. Submitting drops a tag into the stocking
   - the day's timeline and the judging criteria

## What admins do (`/admin`, log in with the Admin tab)

| When | Do this |
|---|---|
| Before the draw | Check every team appears in the list. Add extra teams under **Add team**; the password is shown once, so share it with the team |
| 9:00 | **Open spinning** |
| About 9:30 | **Close draw**. Anyone who hasn't used their respin is locked on their first brief |
| 9:30 | Nothing to press: every team's clock starts on its own. If the day runs late, change the deadline on `/admin` |
| 12:30 PM | Round 1 GitHub submission deadline |
| 12:45 PM | **Release to all** sends out the Snowball twists. To release to only some teams, tick their rows and use **Release to selected** |
| 3:30 PM | Submissions close by themselves. **Submissions** tab → **Export CSV** for the judges (final evaluations 4:00–5:00 PM, results after 6:00 PM) |

**Clicking a team row** shows its brief, twist and submission, plus these buttons:
- **Spin for team**: when a team can't log in, or a laptop dies
- **Release twist**: for just that team
- **Deadline +10 min**: emergency extension for one team
- **New password**: the old one stops working
- **Reset team**: wipes the brief, tries, twist and submission. Only use it if something broke

**View as team** opens the team pages as a test team. Use it to show volunteers the flow, or to check things. It never uses up a real brief, and the banner at the top resets it.

**Briefs tab.** All 30 prepared briefs, and which team holds each. Every brief already has its dataset download link. Click one to edit its text or link.

## Good to know

- **Several laptops** can be logged in as admin, or as the same team, at once.
- **No two teams get the same brief.** Each brief is a pre-made set of dataset, user, format and Snowball twist, handed out at random. Each target user appears only once.
- **Twists are already set inside each brief**, so a clash like "colour blind" for a visually impaired user can't happen. Keep the paper bowl as a backup only.
- If the site goes down, run the doc's fallback: organisers spin on the team's behalf from the admin page, or use paper.
- The site checks a small shared "is the draw open?" answer about every 10 s while a team waits for the draw, and every 30 s from 12:45 PM until their twist is out. Otherwise it checks every 5 minutes.
- **Something went wrong?** The **Contingency** tab on `/admin` lists the fix for each problem.
