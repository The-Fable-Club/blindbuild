// Production setup for the Blind Build schema in the "events" database.
// Reads DATABASE_URL from .env.local (or the environment).
//
//   node scripts/setup.mjs migrate                 apply db/migrations/*.sql
//   node scripts/setup.mjs combos                  load db/combos.json (only if the table is empty)
//   node scripts/setup.mjs combos --replace        swap every brief for db/combos.json (refused once a real team has spun;
//                                                  the TEST team is reset)
//   node scripts/setup.mjs formats                 copy the format of each brief from db/combos.json into
//                                                  the database (matched by dataset + user; nothing else changes)
//   node scripts/setup.mjs admin <username>        create/replace an admin, prints the password
//   node scripts/setup.mjs test-team               create the organisers' TEST team
//   node scripts/setup.mjs teams <file.csv>        create teams from "id,name,member1;member2;member3"
//   node scripts/setup.mjs teams <count>           create BB-01..BB-NN with placeholder names
//
// Team passwords are written to credentials/ (gitignored) as a CSV and a
// printable cards page. They are only shown once; reset from the admin page.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import postgres from "postgres";
import bcrypt from "bcryptjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
if (!process.env.DATABASE_URL && fs.existsSync(path.join(root, ".env.local"))) {
  for (const line of fs.readFileSync(path.join(root, ".env.local"), "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set (put it in .env.local).");
  process.exit(1);
}
const sql = postgres(url, { prepare: false, max: 1 });
const [cmd, arg] = process.argv.slice(2);

const pw = (len = 6) => {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(crypto.randomBytes(len), (b) => abc[b % abc.length]).join("");
};

// Update each brief's format (mission / mission_desc columns) in place, so
// teams already holding a brief keep it.
async function formats() {
  const list = JSON.parse(fs.readFileSync(path.join(root, "db", "combos.json"), "utf8"));
  let updated = 0;
  for (const c of list) {
    const r = await sql`update blindbuild.combos set mission = ${c.mission}, mission_desc = ${c.mission_desc}
                        where dataset = ${c.dataset} and target_user = ${c.target_user}`;
    if (r.count === 1) updated++;
    else console.warn(`no single match for ${c.dataset} / ${c.target_user} (${r.count})`);
  }
  console.log(`formats updated on ${updated} of ${list.length} briefs`);
}

async function migrate() {
  await sql`create table if not exists public._bb_migrations (name text primary key, applied_at timestamptz default now())`;
  const done = new Set((await sql`select name from public._bb_migrations`).map((r) => r.name));
  const dir = path.join(root, "db", "migrations");
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(f)) continue;
    await sql.begin(async (tx) => {
      await tx.unsafe(fs.readFileSync(path.join(dir, f), "utf8")).simple();
      await tx`insert into public._bb_migrations (name) values (${f})`;
    });
    console.log("applied", f);
  }
  console.log("migrations up to date");
}

async function combos(mode) {
  const list = JSON.parse(fs.readFileSync(path.join(root, "db", "combos.json"), "utf8"));
  const insert = async (q) => {
    for (const c of list) await q`insert into blindbuild.combos ${q(c)}`;
  };
  const [{ n }] = await sql`select count(*)::int as n from blindbuild.combos`;
  if (mode === "--replace") {
    await sql.begin(async (q) => {
      const held = await q`select id from blindbuild.teams
                           where not is_test and (combo_id is not null or discarded_combo_id is not null)`;
      if (held.length) throw new Error(`refusing to replace: ${held.length} real team(s) already spun (${held.map((t) => t.id).join(", ")}). Reset them on /admin first.`);
      await q`update blindbuild.teams set tries = 0, combo_id = null, discarded_combo_id = null, locked = false,
                curveball_released = false, curveball_revealed = false, spun_at = null where is_test`;
      await q`delete from blindbuild.combos`;
      await insert(q);
    });
    return console.log(`replaced ${n} combos with ${list.length} from db/combos.json (TEST team reset)`);
  }
  if (mode) throw new Error(`unknown option ${mode} (did you mean --replace?)`);
  if (n > 0) return console.log(`combos already loaded (${n}); use "combos --replace" to swap them, or edit them from the admin page`);
  await insert(sql);
  console.log(`loaded ${list.length} combos`);
}

async function admin(username) {
  if (!username) throw new Error("usage: admin <username>");
  const p = pw(10);
  await sql`insert into blindbuild.admins (username, password_hash) values (${username}, ${bcrypt.hashSync(p, 10)})
            on conflict (username) do update set password_hash = excluded.password_hash`;
  console.log(`admin ${username}  password: ${p}`);
}

async function createTeams(rows) {
  const out = [];
  for (const r of rows) {
    const p = pw();
    await sql`insert into blindbuild.teams (id, name, members, password_hash, is_test)
              values (${r.id}, ${r.name}, ${r.members}, ${bcrypt.hashSync(p, 10)}, ${!!r.isTest})
              on conflict (id) do update set name = excluded.name, members = excluded.members, password_hash = excluded.password_hash`;
    out.push({ ...r, password: p });
  }
  return out;
}

function writeCards(teams) {
  const dir = path.join(root, "credentials");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
  fs.writeFileSync(path.join(dir, `teams-${stamp}.csv`), ["id,name,members,password", ...teams.map((t) => `${t.id},"${t.name}","${t.members.join("; ")}",${t.password}`)].join("\n"));
  const card = (t) => `<div class="c"><div class="k">BLIND BUILD · TEAM LOGIN</div><div class="n">${t.name}</div><div class="r"><span>Team ID</span><b>${t.id}</b></div><div class="r"><span>Password</span><b>${t.password}</b></div><div class="u">blindbuild.thefableclub.com</div></div>`;
  fs.writeFileSync(
    path.join(dir, `cards-${stamp}.html`),
    `<!doctype html><meta charset="utf-8"><title>Blind Build cards</title><style>
body{font-family:system-ui,sans-serif;margin:0;padding:12mm;background:#fff}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}
.c{border:1.5px dashed #c4643b;border-radius:4mm;padding:5mm;break-inside:avoid;background:#f6efe7;color:#1e2621}
.k{font-size:8pt;letter-spacing:.2em;color:#c4643b;font-weight:700}.n{font-size:14pt;font-weight:800;margin:2mm 0 3mm}
.r{display:flex;justify-content:space-between;font-size:11pt;margin:1mm 0}.r b{font-family:monospace;font-size:13pt}
.u{margin-top:3mm;font-size:8pt;color:#6e6a64}</style><div class="g">${teams.map(card).join("")}</div>`,
  );
  console.log(`wrote credentials/teams-${stamp}.csv and credentials/cards-${stamp}.html (print it, cut along the dashes)`);
}

try {
  if (cmd === "migrate") await migrate();
  else if (cmd === "combos") await combos(arg);
  else if (cmd === "formats") await formats();
  else if (cmd === "admin") await admin(arg);
  else if (cmd === "test-team") {
    const [t] = await createTeams([{ id: "TEST", name: "Organisers' test team", members: ["Admins"], isTest: true }]);
    console.log(`TEST team password: ${t.password} (admins use their own login; this is for a volunteer laptop)`);
  } else if (cmd === "teams") {
    let rows;
    if (/^\d+$/.test(arg ?? "")) {
      rows = Array.from({ length: Number(arg) }, (_, i) => ({ id: `BB-${String(i + 1).padStart(2, "0")}`, name: `Team ${i + 1}`, members: [] }));
    } else {
      if (!arg || !fs.existsSync(arg)) throw new Error("usage: teams <count | file.csv>");
      rows = fs.readFileSync(arg, "utf8").split(/\r?\n/).filter((l) => l.trim() && !/^id,/i.test(l)).map((l) => {
        const [id, name, members = ""] = l.split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
        return { id: id.toUpperCase(), name, members: members.split(";").map((m) => m.trim()).filter(Boolean).slice(0, 3) };
      });
    }
    writeCards(await createTeams(rows));
  } else {
    console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(0, 13).join("\n"));
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
