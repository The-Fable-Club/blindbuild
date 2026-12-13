import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * Tiny database layer with two back ends:
 *  - DATABASE_URL set  -> real Postgres (the "events" Supabase project) via postgres.js
 *  - DATABASE_URL empty -> PGlite, a real Postgres compiled to wasm, stored in ./.data
 * Both speak the same SQL, so the code below never cares which one is running.
 */

export type Row = Record<string, unknown>;
export interface Q {
  query<T = Row>(text: string, params?: unknown[]): Promise<T[]>;
}
interface Db extends Q {
  tx<T>(fn: (q: Q) => Promise<T>): Promise<T>;
}

const MIGRATIONS_DIR = path.join(process.cwd(), "db", "migrations");

async function migrate(db: Db) {
  await db.query(`create table if not exists public._bb_migrations (name text primary key, applied_at timestamptz default now())`);
  const done = new Set((await db.query<{ name: string }>(`select name from public._bb_migrations`)).map((r) => r.name));
  const files = fs.readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort();
  for (const f of files) {
    if (done.has(f)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, f), "utf8");
    await db.tx(async (q) => {
      await execMulti(q, sql);
      await q.query(`insert into public._bb_migrations (name) values ($1)`, [f]);
    });
    console.log(`[db] applied ${f}`);
  }
}

// Run a file that holds several statements. Both drivers support multi-statement
// text when no parameters are passed.
async function execMulti(q: Q, sql: string) {
  const anyQ = q as unknown as { __multi?: (s: string) => Promise<void> };
  if (anyQ.__multi) return anyQ.__multi(sql);
  await q.query(sql);
}

async function makePostgres(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  // prepare:false: safe behind any Supabase pooler.
  // Supabase session pooler (port 5432) has a pool of 15 on the free plan, shared by every
  // running copy of the site, so each copy keeps at most 2. (Transaction mode, port 6543,
  // hangs with postgres.js pipelining, so stay on session mode.)
  const sql = postgres(url, { prepare: false, max: 2, idle_timeout: 10, connect_timeout: 15 });
  type Unsafe = { unsafe: (t: string, p?: never[]) => Promise<unknown> & { simple: () => Promise<unknown> } };
  const wrap = (s: Unsafe): Q & { __multi: (t: string) => Promise<void> } => ({
    query: async <T,>(text: string, params: unknown[] = []) => (await s.unsafe(text, params as never[])) as unknown as T[],
    __multi: async (text: string) => {
      await s.unsafe(text).simple();
    },
  });
  const base = wrap(sql as unknown as Unsafe);
  return {
    ...base,
    tx: <T,>(fn: (q: Q) => Promise<T>) => sql.begin((t) => fn(wrap(t as unknown as Unsafe))) as Promise<T>,
  };
}

async function makePglite(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  // On Vercel (demo mode, no DATABASE_URL) only /tmp is writable, and it is
  // per instance: data can reset at any time. Fine for a preview, not for the event.
  const dir = process.env.VERCEL ? "/tmp/bb-pglite" : path.join(process.cwd(), ".data", "pglite");
  fs.mkdirSync(dir, { recursive: true });
  const pg = new PGlite(dir);
  await pg.waitReady;
  // PGlite has one connection, so run transactions one after another.
  let chain: Promise<unknown> = Promise.resolve();
  const serial = <T,>(fn: () => Promise<T>) => {
    const next = chain.then(fn, fn);
    chain = next.catch(() => undefined);
    return next;
  };
  type Tx = { query: (t: string, p?: unknown[]) => Promise<{ rows: unknown[] }>; exec: (t: string) => Promise<unknown> };
  const wrap = (s: Tx): Q & { __multi: (t: string) => Promise<void> } => ({
    query: async <T,>(text: string, params: unknown[] = []) => (await s.query(text, params)).rows as T[],
    __multi: async (text: string) => {
      await s.exec(text);
    },
  });
  return {
    query: <T,>(text: string, params?: unknown[]) => serial(() => wrap(pg as unknown as Tx).query<T>(text, params)),
    tx: <T,>(fn: (q: Q) => Promise<T>) => serial(() => pg.transaction((t) => fn(wrap(t as unknown as Tx)))) as Promise<T>,
  };
}

const g = globalThis as unknown as { __bbDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!g.__bbDb) {
    g.__bbDb = (async () => {
      const url = process.env.DATABASE_URL?.trim();
      const db = url ? await makePostgres(url) : await makePglite();
      await migrate(db);
      if (!url) {
        const { ensureDevSeed } = await import("./seed");
        await ensureDevSeed(db);
      }
      return db;
    })();
    g.__bbDb.catch(() => {
      g.__bbDb = undefined;
    });
  }
  return g.__bbDb;
}
