# Blind Build site: guide for the organising team

The site runs the Blind Build draw on 16 December. Teams spin for their brief on it, get their curveball, and submit their project. Organisers run all of it from one admin page.

**Site:** https://blindbuild-nine.vercel.app (later blindbuild.thefableclub.com)

> **Right now it's in demo mode.** No real database is connected yet, so data can reset at any time. Try it freely:
> - Admin: `admin` / `admin`
> - Teams: `BB-01`, `BB-02`, `BB-03`, password `snow`
>
> Real logins and the final briefs come once the database is set up.

---

## What a team sees

1. **Home page.** A night-time hero with the slot machine, then a scroll-through explainer: the draw, the brief, the day, the curveball, the rules and what to submit. "Spin for your brief" and "Pull the lever" both lead to login.
2. **Login.** The Team ID and password are printed on the card each team gets at check-in. Several laptops can be logged in to the same team. A snowman beside the form shuts its eyes while you type the password and shakes its head at a wrong one.
3. **Rules.** Seven short rules. The team taps "We're in".
4. **Spin.** The lever stays locked until an organiser opens spinning. Pulling it dims the page and a sleigh flies off to the moon with bells ringing, then comes back over the machine and drops a present in. The three reels show the brief once it lands:
   - **Dataset**: the data they must build on
   - **User**: who they build for
   - **Format**: what the product must do

   They can **keep** the brief or use their **one respin**. Respinning throws the first brief away for good, and the second one is final. The speaker button in the header mutes the sound.
5. **Brief page.** This is the team's home for the day:
   - their dataset, user and format, with the dataset download link
   - a **build clock** that counts down from 9:00 AM to the 3:30 PM deadline on its own, with a candle that burns down beside it
   - the **curveball** envelope, sealed until we release it; then it starts to glow and wiggle, and they break the seal to slide the letter out
   - the **submission form**: GitHub link, deployment link, and a note under 100 words. They can edit it until the deadline, and it locks at 3:30 PM. Submitting drops a tag into the stocking
   - the day's timeline and the judging criteria

## What admins do (`/admin`, log in with the Admin tab)

| When | Do this |
|---|---|
| Before the draw | Check every team appears in the list. Add walk-in teams under **Add team**; the password is shown once, so write it on their card |
| 8:45 | **Open spinning**. Put **Stage view** on the projector, where each spin lands live on the big screen |
| About 9:00 | **Close draw**. Anyone who hasn't used their respin is locked on their first brief |
| 9:00 | Nothing to press: every team's clock starts on its own. If the day runs late, change the deadline on `/admin` |
| 12:40 PM | **Release to all** sends out the Snowball twists (after Round 1 evaluation). To release to only some teams, tick their rows and use **Release to selected** |
| 3:30 PM | Submissions close by themselves. **Submissions** tab → **Export CSV** for the judges |

**Clicking a team row** shows its brief, curveball and submission, plus these buttons:
- **Spin for team**: when a team can't log in, or a laptop dies
- **Release curveball**: for just that team
- **Deadline +10 min**: emergency extension for one team
- **New password**: the old one stops working
- **Reset team**: wipes the brief, tries, curveball and submission. Only use it if something broke

**View as team** opens the team pages as a test team. Use it to show volunteers the flow, or to check things. It never uses up a real brief, and the banner at the top resets it.

**Briefs tab.** All 30 prepared briefs, and which team holds each. Every brief already has its dataset download link. Click one to edit its text or link.

## Good to know

- **Several laptops** can be logged in as admin, or as the same team, at once.
- **No two teams get the same brief.** Each brief is a pre-made set of dataset, user, format and curveball, handed out at random. Each target user appears only once.
- **Curveballs are already set inside each brief**, so a clash like "colour blind" for a visually impaired user can't happen. Keep the paper bowl as a backup only.
- If the site goes down, run the doc's fallback: organisers spin on the team's behalf from the admin page, or use paper.
- The site checks for updates every few seconds only while a team waits for the draw to open, and every 20 s from 12:30 PM until their Snowball twist is out. Otherwise it checks every 5 minutes.
