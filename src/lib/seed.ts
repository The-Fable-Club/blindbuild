import "server-only";
import bcrypt from "bcryptjs";
import combos from "../../db/combos.json";
import type { Q } from "./db";

type Combo = (typeof combos)[number];

export async function insertCombos(q: Q, list: Combo[] = combos) {
  for (const c of list) {
    await q.query(
      `insert into blindbuild.combos (dataset, dataset_desc, dataset_url, target_user, user_desc, mission, mission_desc, curveball, curveball_desc)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [c.dataset, c.dataset_desc, c.dataset_url, c.target_user, c.user_desc, c.mission, c.mission_desc, c.curveball, c.curveball_desc],
    );
  }
}

/** Local dev only: fill an empty database with combos, a few teams and an admin. */
export async function ensureDevSeed(q: Q) {
  const [{ n }] = await q.query<{ n: number }>(`select count(*)::int as n from blindbuild.combos`);
  if (n === 0) await insertCombos(q);
  const [{ a }] = await q.query<{ a: number }>(`select count(*)::int as a from blindbuild.admins`);
  if (a === 0) {
    await q.query(`insert into blindbuild.admins (username, password_hash) values ('admin', $1)`, [bcrypt.hashSync("admin", 10)]);
    const hash = bcrypt.hashSync("snow", 10);
    const teams: [string, string, string[], boolean][] = [
      ["TEST", "Organisers' test team", ["Admins"], true],
      ["BB-01", "Jingle Bytes", ["Asha", "Ravi"], false],
      ["BB-02", "Sleigh Coders", ["Meera", "Karthik", "Divya"], false],
      ["BB-03", "Null Pointers", ["Arjun"], false],
    ];
    for (const [id, name, members, isTest] of teams) {
      await q.query(`insert into blindbuild.teams (id, name, members, password_hash, is_test) values ($1,$2,$3,$4,$5)`, [id, name, members, hash, isTest]);
    }
    console.log("[db] dev seed: admin/admin, teams BB-01..BB-03 password 'snow'");
  }
}
