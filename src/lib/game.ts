import "server-only";
import bcrypt from "bcryptjs";
import { getDb, type Q } from "./db";

export class GameError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

type TeamRow = {
  id: string;
  name: string;
  members: string[];
  password_hash: string;
  is_test: boolean;
  rules_accepted: boolean;
  tries: number;
  combo_id: number | null;
  discarded_combo_id: number | null;
  locked: boolean;
  curveball_released: boolean;
  curveball_revealed: boolean;
  submit_extension: string | Date | null;
  spun_at: string | Date | null;
};
type ComboRow = {
  id: number;
  dataset: string;
  dataset_desc: string;
  dataset_url: string | null;
  target_user: string;
  user_desc: string;
  mission: string;
  mission_desc: string;
  curveball: string;
  curveball_desc: string;
};
type StateRow = { draw_open: boolean; draw_closed: boolean; round1_deadline: string | Date; submit_deadline: string | Date };
type SubmissionRow = {
  team_id: string;
  repo_url: string;
  demo_url: string;
  note: string;
  github_usernames: string;
  project_title: string;
  r1_concept: string;
  r1_novelty: string;
  r1_challenge: string;
  r1_submitted_at: string | Date | null;
  r1_updated_at: string | Date | null;
  r2_twist: string;
  r2_data_format: string;
  r2_tech: string;
  r2_limits: string;
  r2_submitted_at: string | Date | null;
  r2_updated_at: string | Date | null;
  submitted_at: string | Date;
  updated_at: string | Date;
};

const iso = (d: string | Date | null | undefined) => (d == null ? null : new Date(d).toISOString());

function mapSubmission(s: Omit<SubmissionRow, "team_id"> | null): SubmissionData | null {
  if (!s) return null;
  return {
    repoUrl: s.repo_url,
    demoUrl: s.demo_url ?? "",
    note: s.note ?? "",
    githubUsernames: s.github_usernames ?? "",
    projectTitle: s.project_title ?? "",
    r1Concept: s.r1_concept ?? "",
    r1Novelty: s.r1_novelty ?? "",
    r1Challenge: s.r1_challenge ?? "",
    r1SubmittedAt: iso(s.r1_submitted_at),
    r1UpdatedAt: iso(s.r1_updated_at),
    r2Twist: s.r2_twist ?? "",
    r2DataFormat: s.r2_data_format ?? "",
    r2Tech: s.r2_tech ?? "",
    r2Limits: s.r2_limits ?? "",
    r2SubmittedAt: iso(s.r2_submitted_at),
    r2UpdatedAt: iso(s.r2_updated_at),
    submittedAt: iso(s.submitted_at),
    updatedAt: iso(s.updated_at),
  };
}

async function getState(q: Q) {
  const [s] = await q.query<StateRow>(`select draw_open, draw_closed, round1_deadline, submit_deadline from blindbuild.state where id = 1`);
  return s;
}

function brief(c: ComboRow) {
  return {
    dataset: { name: c.dataset, desc: c.dataset_desc, url: c.dataset_url },
    user: { name: c.target_user, desc: c.user_desc },
    mission: { name: c.mission, desc: c.mission_desc },
  };
}
import type { Brief, SubmissionData } from "./game-types";
export type { Brief, SubmissionData };

/* ------------------------------------------------------------------ auth */

export async function checkTeamLogin(id: string, password: string) {
  const db = await getDb();
  const [t] = await db.query<TeamRow>(`select * from blindbuild.teams where upper(id) = upper($1)`, [id.trim()]);
  if (!t || !(await bcrypt.compare(password, t.password_hash))) return null;
  return t.id;
}

export async function checkAdminLogin(username: string, password: string) {
  const db = await getDb();
  const [a] = await db.query<{ username: string; password_hash: string }>(`select * from blindbuild.admins where lower(username) = lower($1)`, [username.trim()]);
  if (!a || !(await bcrypt.compare(password, a.password_hash))) return null;
  return a.username;
}

export async function getTestTeamId() {
  const db = await getDb();
  const [t] = await db.query<{ id: string }>(`select id from blindbuild.teams where is_test order by created_at limit 1`);
  if (!t) throw new GameError("No test team exists. Create one from the admin page.", 404);
  return t.id;
}

/* ------------------------------------------------------------ team view */

export async function getTeamView(teamId: string) {
  const db = await getDb();
  // One round trip: team + brief + state + submission. This is what every team polls.
  const [r] = await db.query<
    TeamRow &
      StateRow &
      Partial<ComboRow> & {
        s_repo: string | null;
        s_demo: string | null;
        s_note: string | null;
        s_gh: string | null;
        s_title: string | null;
        s_r1_c: string | null;
        s_r1_n: string | null;
        s_r1_ch: string | null;
        s_r1_at: string | Date | null;
        s_r1_up: string | Date | null;
        s_r2_tw: string | null;
        s_r2_df: string | null;
        s_r2_te: string | null;
        s_r2_li: string | null;
        s_r2_at: string | Date | null;
        s_r2_up: string | Date | null;
        s_at: string | Date | null;
        s_up: string | Date | null;
      }
  >(
    `select t.*, st.draw_open, st.draw_closed, st.round1_deadline, st.submit_deadline,
            c.dataset, c.dataset_desc, c.dataset_url, c.target_user, c.user_desc, c.mission, c.mission_desc, c.curveball, c.curveball_desc,
            s.repo_url as s_repo, s.demo_url as s_demo, s.note as s_note, s.github_usernames as s_gh,
            s.project_title as s_title, s.r1_concept as s_r1_c, s.r1_novelty as s_r1_n, s.r1_challenge as s_r1_ch,
            s.r1_submitted_at as s_r1_at, s.r1_updated_at as s_r1_up,
            s.r2_twist as s_r2_tw, s.r2_data_format as s_r2_df, s.r2_tech as s_r2_te, s.r2_limits as s_r2_li,
            s.r2_submitted_at as s_r2_at, s.r2_updated_at as s_r2_up,
            s.submitted_at as s_at, s.updated_at as s_up
       from blindbuild.teams t
       cross join blindbuild.state st
       left join blindbuild.combos c on c.id = t.combo_id
       left join blindbuild.submissions s on s.team_id = t.id
      where t.id = $1`,
    [teamId],
  );
  if (!r) throw new GameError("Team not found", 404);
  const t = r;
  const state = r;
  const c = r.combo_id ? (r as unknown as ComboRow) : null;
  const sub = r.s_repo
    ? mapSubmission({
        repo_url: r.s_repo,
        demo_url: r.s_demo ?? "",
        note: r.s_note ?? "",
        github_usernames: r.s_gh ?? "",
        project_title: r.s_title ?? "",
        r1_concept: r.s_r1_c ?? "",
        r1_novelty: r.s_r1_n ?? "",
        r1_challenge: r.s_r1_ch ?? "",
        r1_submitted_at: r.s_r1_at,
        r1_updated_at: r.s_r1_up,
        r2_twist: r.s_r2_tw ?? "",
        r2_data_format: r.s_r2_df ?? "",
        r2_tech: r.s_r2_te ?? "",
        r2_limits: r.s_r2_li ?? "",
        r2_submitted_at: r.s_r2_at,
        r2_updated_at: r.s_r2_up,
        submitted_at: r.s_at!,
        updated_at: r.s_up!,
      })
    : null;
  const deadline = iso(t.submit_extension ?? state.submit_deadline)!;
  return {
    team: {
      id: t.id,
      name: t.name,
      members: t.members,
      isTest: t.is_test,
      rulesAccepted: t.rules_accepted,
      tries: t.tries,
      locked: t.locked,
      curveballReleased: t.curveball_released,
      curveballRevealed: t.curveball_revealed,
    },
    brief: c ? brief(c) : null,
    // The curveball text only leaves the server once the team pulls its lever.
    curveball: c && t.curveball_revealed ? { name: c.curveball, desc: c.curveball_desc } : null,
    submission: sub,
    state: { drawOpen: state.draw_open, drawClosed: state.draw_closed },
    round1Deadline: iso(state.round1_deadline)!,
    deadline,
    now: new Date().toISOString(),
  };
}
export type TeamView = Awaited<ReturnType<typeof getTeamView>>;

export async function acceptRules(teamId: string) {
  const db = await getDb();
  await db.query(`update blindbuild.teams set rules_accepted = true where id = $1`, [teamId]);
}

/**
 * Hand the team a random unused combo. Serialised with an advisory lock so two
 * teams spinning in the same millisecond can never get the same combo.
 * byAdmin: an organiser spinning on the team's behalf (skips the rules gate and
 * the draw-open gate).
 */
export async function spin(teamId: string, opts: { byAdmin?: boolean } = {}) {
  const db = await getDb();
  return db.tx(async (q) => {
    await q.query(`select pg_advisory_xact_lock(7316)`);
    const [t] = await q.query<TeamRow>(`select * from blindbuild.teams where id = $1 for update`, [teamId]);
    if (!t) throw new GameError("Team not found", 404);
    if (!t.is_test && !opts.byAdmin) {
      const s = await getState(q);
      if (s.draw_closed) throw new GameError("The draw is closed.");
      if (!s.draw_open) throw new GameError("Spinning hasn't been opened yet. Hold tight!");
      if (!t.rules_accepted) throw new GameError("Accept the rules first.");
    }
    if (t.locked || t.tries >= 2) throw new GameError("Your brief is locked in.");
    const exclude = [t.combo_id, t.discarded_combo_id].filter((x): x is number => x != null);
    const [pick] = await q.query<ComboRow>(
      `select c.* from blindbuild.combos c
        where not (c.id = any($1::int[]))
          and ($2 or not exists (
                select 1 from blindbuild.teams o
                 where o.combo_id = c.id and not o.is_test and o.id <> $3))
        order by random() limit 1`,
      [exclude, t.is_test, t.id],
    );
    if (!pick) throw new GameError("The pool is empty. Call an organiser.", 409);
    const tries = t.tries + 1;
    await q.query(
      `update blindbuild.teams
          set discarded_combo_id = combo_id, combo_id = $2, tries = $3, locked = $4, spun_at = now()
        where id = $1`,
      [t.id, pick.id, tries, tries >= 2],
    );
    return { brief: brief(pick), tries, locked: tries >= 2 };
  });
}

export async function keep(teamId: string) {
  const db = await getDb();
  const rows = await db.query(`update blindbuild.teams set locked = true where id = $1 and combo_id is not null returning id`, [teamId]);
  if (!rows.length) throw new GameError("Spin first.");
}

export async function revealCurveball(teamId: string) {
  const db = await getDb();
  const [r] = await db.query<{ curveball: string; curveball_desc: string }>(
    `update blindbuild.teams t set curveball_revealed = true
       from blindbuild.combos c
      where t.id = $1 and t.curveball_released and c.id = t.combo_id
      returning c.curveball, c.curveball_desc`,
    [teamId],
  );
  if (!r) throw new GameError("Your Snowball twist hasn't been released yet.");
  return { name: r.curveball, desc: r.curveball_desc };
}

export async function submitRound1(teamId: string, data: { repoUrl: string; githubUsernames: string; projectTitle: string; concept: string; novelty: string; challenge: string }) {
  const db = await getDb();
  const [t] = await db.query<TeamRow>(`select * from blindbuild.teams where id = $1`, [teamId]);
  if (!t?.combo_id) throw new GameError("Spin for your brief first.");
  const s = await getState(db);
  if (!t.is_test && Date.now() > new Date(s.round1_deadline).getTime()) throw new GameError("Round 1 submissions are closed.");
  await db.query(
    `insert into blindbuild.submissions (team_id, repo_url, github_usernames, project_title, r1_concept, r1_novelty, r1_challenge, r1_submitted_at, r1_updated_at)
     values ($1,$2,$3,$4,$5,$6,$7, now(), now())
     on conflict (team_id) do update set
       repo_url = excluded.repo_url,
       github_usernames = excluded.github_usernames,
       project_title = excluded.project_title,
       r1_concept = excluded.r1_concept,
       r1_novelty = excluded.r1_novelty,
       r1_challenge = excluded.r1_challenge,
       r1_submitted_at = coalesce(blindbuild.submissions.r1_submitted_at, now()),
       r1_updated_at = now(),
       updated_at = now()`,
    [teamId, data.repoUrl, data.githubUsernames, data.projectTitle, data.concept, data.novelty, data.challenge],
  );
}

export async function submitRound2(teamId: string, data: { repoUrl: string; demoUrl: string; githubUsernames: string; twist: string; dataFormat: string; tech: string; limits: string }) {
  const db = await getDb();
  const [t] = await db.query<TeamRow>(`select * from blindbuild.teams where id = $1`, [teamId]);
  if (!t?.combo_id) throw new GameError("Spin for your brief first.");
  const s = await getState(db);
  if (!t.is_test && Date.now() <= new Date(s.round1_deadline).getTime()) throw new GameError("Final round opens once Round 1 locks.");
  const deadline = new Date(t.submit_extension ?? s.submit_deadline);
  if (Date.now() > deadline.getTime()) throw new GameError("Submissions are closed.");
  await db.query(
    `insert into blindbuild.submissions (team_id, repo_url, demo_url, github_usernames, r2_twist, r2_data_format, r2_tech, r2_limits, r2_submitted_at, r2_updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8, now(), now())
     on conflict (team_id) do update set
       repo_url = excluded.repo_url,
       demo_url = excluded.demo_url,
       github_usernames = excluded.github_usernames,
       r2_twist = excluded.r2_twist,
       r2_data_format = excluded.r2_data_format,
       r2_tech = excluded.r2_tech,
       r2_limits = excluded.r2_limits,
       r2_submitted_at = coalesce(blindbuild.submissions.r2_submitted_at, now()),
       r2_updated_at = now(),
       updated_at = now()`,
    [teamId, data.repoUrl, data.demoUrl, data.githubUsernames, data.twist, data.dataFormat, data.tech, data.limits],
  );
}

/* ---------------------------------------------------------------- admin */

export async function adminOverview() {
  const db = await getDb();
  const state = await getState(db);
  const teams = await db.query<TeamRow>(`select * from blindbuild.teams order by is_test desc, id`);
  const combos = await db.query<ComboRow>(`select * from blindbuild.combos order by id`);
  const subs = await db.query<SubmissionRow>(`select * from blindbuild.submissions`);
  const admins = await db.query<{ username: string }>(`select username from blindbuild.admins order by created_at`);
  const byId = new Map(combos.map((c) => [c.id, c]));
  const subBy = new Map(subs.map((s) => [s.team_id, s]));
  const holder = new Map(teams.filter((t) => t.combo_id && !t.is_test).map((t) => [t.combo_id!, t.id]));
  return {
    state: { drawOpen: state.draw_open, drawClosed: state.draw_closed, round1Deadline: iso(state.round1_deadline), submitDeadline: iso(state.submit_deadline) },
    now: new Date().toISOString(),
    teams: teams.map((t) => {
      const c = t.combo_id ? byId.get(t.combo_id) : undefined;
      const s = subBy.get(t.id);
      return {
        id: t.id,
        name: t.name,
        members: t.members,
        isTest: t.is_test,
        rulesAccepted: t.rules_accepted,
        tries: t.tries,
        locked: t.locked,
        curveballReleased: t.curveball_released,
        curveballRevealed: t.curveball_revealed,
        spunAt: iso(t.spun_at),
        submitExtension: iso(t.submit_extension),
        combo: c ?? null,
        submission: mapSubmission(s ?? null),
      };
    }),
    combos: combos.map((c) => ({ ...c, heldBy: holder.get(c.id) ?? null })),
    admins: admins.map((a) => a.username),
  };
}
export type AdminOverview = Awaited<ReturnType<typeof adminOverview>>;

export async function setDraw(action: "open" | "pause" | "close" | "reopen") {
  const db = await getDb();
  await db.tx(async (q) => {
    if (action === "open") await q.query(`update blindbuild.state set draw_open = true, draw_closed = false, updated_at = now()`);
    if (action === "pause") await q.query(`update blindbuild.state set draw_open = false, updated_at = now()`);
    if (action === "reopen") await q.query(`update blindbuild.state set draw_closed = false, updated_at = now()`);
    if (action === "close") {
      await q.query(`update blindbuild.state set draw_open = false, draw_closed = true, updated_at = now()`);
      // Anyone still holding a first roll keeps it.
      await q.query(`update blindbuild.teams set locked = true where combo_id is not null and not is_test`);
    }
  });
}

export async function releaseCurveballs(teamIds: string[] | "all") {
  const db = await getDb();
  const rows =
    teamIds === "all"
      ? await db.query(`update blindbuild.teams set curveball_released = true, locked = true where combo_id is not null and not is_test and not curveball_released returning id`)
      : await db.query(`update blindbuild.teams set curveball_released = true, locked = true where combo_id is not null and id = any($1::text[]) returning id`, [teamIds]);
  return rows.length;
}

export async function resetTeam(teamId: string) {
  const db = await getDb();
  await db.query(
    `update blindbuild.teams set tries = 0, combo_id = null, discarded_combo_id = null, locked = false,
        curveball_released = false, curveball_revealed = false, spun_at = null where id = $1`,
    [teamId],
  );
  await db.query(`delete from blindbuild.submissions where team_id = $1`, [teamId]);
}

export async function extendDeadline(teamId: string, minutes: number) {
  const db = await getDb();
  await db.query(
    `update blindbuild.teams t set submit_extension = s.submit_deadline + ($2 || ' minutes')::interval
       from blindbuild.state s where t.id = $1`,
    [teamId, String(minutes)],
  );
}

export async function setDeadline(when: string, round: "r1" | "final" = "final") {
  const db = await getDb();
  const col = round === "r1" ? "round1_deadline" : "submit_deadline";
  await db.query(`update blindbuild.state set ${col} = $1, updated_at = now()`, [when]);
}

export async function addTeam(input: { id: string; name: string; members: string[]; isTest?: boolean }) {
  const db = await getDb();
  const password = makePassword();
  try {
    await db.query(`insert into blindbuild.teams (id, name, members, password_hash, is_test) values ($1,$2,$3,$4,$5)`, [
      input.id.trim().toUpperCase(),
      input.name.trim(),
      input.members,
      await bcrypt.hash(password, 10),
      !!input.isTest,
    ]);
  } catch {
    throw new GameError("That Team ID already exists.");
  }
  return { id: input.id.trim().toUpperCase(), password };
}

export async function resetPassword(teamId: string) {
  const db = await getDb();
  const password = makePassword();
  await db.query(`update blindbuild.teams set password_hash = $2 where id = $1`, [teamId, await bcrypt.hash(password, 10)]);
  return password;
}

export async function updateCombo(id: number, c: Omit<ComboRow, "id">) {
  const db = await getDb();
  await db.query(
    `update blindbuild.combos set dataset=$2, dataset_desc=$3, dataset_url=$4, target_user=$5, user_desc=$6,
       mission=$7, mission_desc=$8, curveball=$9, curveball_desc=$10 where id = $1`,
    [id, c.dataset, c.dataset_desc, c.dataset_url || null, c.target_user, c.user_desc, c.mission, c.mission_desc, c.curveball, c.curveball_desc],
  );
}

export async function stageView() {
  const o = await adminOverview();
  return {
    state: o.state,
    teams: o.teams
      .filter((t) => !t.isTest)
      .map((t) => ({
        id: t.id,
        name: t.name,
        tries: t.tries,
        locked: t.locked,
        spunAt: t.spunAt,
        brief: t.combo ? brief(t.combo) : null,
        curveball: t.combo && t.curveballRevealed ? t.combo.curveball : null,
      })),
  };
}

// Easy to read aloud and type: no 0/O/1/l/I.
export function makePassword(len = 6) {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => abc[b % abc.length]).join("");
}

/** Create an admin, or set a new password if the username exists. */
export async function setAdmin(username: string, password: string) {
  const db = await getDb();
  const name = username.trim();
  const hash = await bcrypt.hash(password, 10);
  const [existing] = await db.query<{ username: string }>(`select username from blindbuild.admins where lower(username) = lower($1)`, [name]);
  if (existing) await db.query(`update blindbuild.admins set password_hash = $2 where username = $1`, [existing.username, hash]);
  else await db.query(`insert into blindbuild.admins (username, password_hash) values ($1, $2)`, [name, hash]);
  return { username: existing?.username ?? name, created: !existing };
}

/** Remove an admin. The last one can't be removed, so nobody gets locked out. */
export async function removeAdmin(username: string) {
  const db = await getDb();
  const [{ n }] = await db.query<{ n: number }>(`select count(*)::int as n from blindbuild.admins`);
  if (n <= 1) throw new GameError("That's the only admin left; add another first.");
  await db.query(`delete from blindbuild.admins where lower(username) = lower($1)`, [username.trim()]);
}
