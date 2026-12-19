"use client";

import { ChevronDown } from "lucide-react";

type Item = { problem: string; steps: string[]; note?: string };
type Group = { title: string; items: Item[] };

// Every fix here uses buttons that exist on this admin page, or the two
// dashboards (Supabase for the database, Vercel for the site).
const GROUPS: Group[] = [
  {
    title: "The site is slow or showing errors",
    items: [
      {
        problem: "Teams see \"Something went wrong\", or pages hang",
        steps: [
          "Tell the room \"one minute\", then don't touch anything on the site.",
          "Supabase dashboard (the \"events\" project) → Database → Restart, or restart the connection pooler. Stuck connections clear in about a minute. Spins already made are saved.",
          "Reload this admin page. If the Teams tab loads, the site is back.",
          "Teams reload their page. Nobody needs to log in again for two days.",
        ],
        note: "Keep the Supabase dashboard open on one organiser's laptop during the draw.",
      },
      {
        problem: "The last deploy broke something",
        steps: [
          "Vercel dashboard → project blindbuild → Deployments.",
          "Find the last deployment marked Ready before the problem, open its ⋯ menu and choose Promote to Production (instant rollback).",
          "Reload the site and check the admin page and a team login.",
        ],
        note: "Don't push changes on event day unless they fix an outage.",
      },
      {
        problem: "The whole site is down",
        steps: [
          "Run the paper fallback: Briefs tab lists all 30 briefs. Give each team a brief from the paper bowl, and write down which team got which.",
          "When the site is back, a team needs a brief on the site to get the twist and submit. Spin for team draws at random and can't assign the paper brief, so decide beforehand whether the site's brief or the paper one counts, and tell the team.",
          "Datasets are on the USB sticks. Each brief links its own zip.",
        ],
      },
    ],
  },
  {
    title: "Logins and spinning",
    items: [
      {
        problem: "A team can't log in, or forgot the password",
        steps: ["Teams tab → click the team's row → New password.", "Read the new password out or send it to them. The old one stops working at once."],
      },
      {
        problem: "A laptop died, or a team can't spin",
        steps: ["Teams tab → click the team's row → Spin for team. They get a brief as if they had pulled the lever.", "Then they log in on another device and see it on their Brief page."],
      },
      {
        problem: "Two teammates spun at the same moment, so it took a second spin and locked the brief",
        steps: [
          "Teams tab → click the team's row → Reset team. This clears the brief, tries, twist and submission.",
          "Tell them one person spins, then they can use their respin together.",
        ],
        note: "Only reset a team that hasn't started building, or tell them they lose the submission.",
      },
      {
        problem: "Spinning was opened too early, or a bug appeared during the draw",
        steps: ["Draw controls → Pause. Nobody can spin while paused; spins already made stay.", "Fix it, then Open spinning again."],
      },
      {
        problem: "Draw closed too soon",
        steps: ["Draw controls → Reopen, then Open spinning. Teams that were locked stay locked; use Reset team for any that need another go."],
      },
      {
        problem: "A team spun the wrong thing, or you want to give them a fresh draw",
        steps: ["Click the team's row → Reset team, then they spin again (or Spin for team)."],
      },
    ],
  },
  {
    title: "Snowball twist",
    items: [
      {
        problem: "Release to all says 0 teams",
        steps: [
          "'Release to all' skips test teams and teams that have no brief yet, and the toast now shows the real count.",
          "Check the Teams tab: every real team should show a brief. If one hasn't spun, use Release to selected after they do.",
        ],
      },
      {
        problem: "Some teams didn't get the twist",
        steps: [
          "Teams tab: a 'twist out' chip means it was sent, 'twist seen' means they opened it.",
          "Tick the rows without a chip → Release to selected, or open a row → Release twist.",
          "Ask them to reload the Brief page. It checks every 30 seconds from 12:30 PM, so wait up to a minute.",
        ],
      },
      {
        problem: "The twist was released to the wrong teams",
        steps: ["It can't be taken back for a team that already opened it. Tell them directly; don't Reset team unless you really mean to wipe their work."],
      },
    ],
  },
  {
    title: "Deadlines and submissions",
    items: [
      {
        problem: "The day runs late, or you need to move the deadline for everyone",
        steps: ["Round 1 or Final deadline card → Change, pick the new time → save.", "The build clock and timeline follow on their own."],
        note: "There are two deadlines: Round 1 (12:30 PM, the site locks Round 1 and opens the final form after it) and the final one (3:30 PM).",
      },
      {
        problem: "One team needs more time",
        steps: ["Click the team's row → Deadline +10 min. Repeat for more."],
      },
      {
        problem: "A team can't submit (form error, or the deadline passed)",
        steps: [
          "Give them an extension (row → Deadline +10 min) and ask them to try again.",
          "If it still fails, get their public GitHub and demo links by message and note them down. They can be added later.",
        ],
      },
      {
        problem: "Judges need the submissions",
        steps: ["Submissions tab → Export CSV."],
      },
    ],
  },
  {
    title: "Datasets, Wi-Fi and access",
    items: [
      {
        problem: "A dataset download is slow or fails",
        steps: ["Hand out the zip from the USB stick. Teams only need their own."],
      },
      {
        problem: "Someone else may know the admin password",
        steps: ["Admins tab → enter your username and a new password → Save admin. Do it before the draw anyway."],
      },
      {
        problem: "A team asks to see the site as a team would",
        steps: ["View as team (top right) uses the test team. It never uses a real brief."],
      },
    ],
  },
  {
    title: "Please don't",
    items: [
      {
        problem: "Test or stress the live site on the day",
        steps: ["Watch this page instead. It shows who has spun, who has submitted and who has seen the twist.", "Load testing the live site took it down once already."],
      },
    ],
  },
];

export function Contingency() {
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-sm text-ink/70">If something goes wrong, find it here. Every fix uses buttons on this page or the Supabase and Vercel dashboards.</p>
      {GROUPS.map((g) => (
        <section key={g.title}>
          <h3 className="text-[10px] font-bold tracking-label text-clay">{g.title.toUpperCase()}</h3>
          <div className="mt-2 divide-y divide-line overflow-hidden rounded-[1.25rem] border border-line bg-paper">
            {g.items.map((it) => (
              <details key={it.problem} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold hover:text-clay">
                  {it.problem}
                  <ChevronDown className="size-4 shrink-0 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4 text-sm">
                  <ol className="list-decimal space-y-1.5 pl-5 text-ink/80">
                    {it.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  {it.note && <p className="mt-3 rounded-lg bg-cream px-3 py-2 text-xs text-ink/70">{it.note}</p>}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
