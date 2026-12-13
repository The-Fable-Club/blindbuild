// Load test for a PREVIEW copy of the Blind Build site (never the live one).
//
//   node scripts/load-test.mjs <preview-url> <team-id> <team-password> [admin-user] [admin-password]
//
// Runs three phases and prints a pass/fail line for each:
//   1. Draw:   120 simulated laptops each ask for their brief every 3 s for 3 minutes
//   2. Burst:  150 requests at the same moment (everyone refreshing at once)
//   3. Admin:  5 admin pages polling every 5 s for 1 minute (only if admin login given)
// Then it waits 2 minutes and checks a fresh login still works.
//
// Node 18+ (uses built-in fetch). No other dependencies.

const [base, teamId, teamPw, adminUser, adminPw] = process.argv.slice(2);
if (!base || !teamId || !teamPw) {
  console.log("usage: node scripts/load-test.mjs <preview-url> <team-id> <team-password> [admin-user] [admin-password]");
  process.exit(1);
}
const url = new URL(base);
const LIVE = ["blindbuild.thefableclub.com", "blindbuild-nine.vercel.app"];
if (LIVE.includes(url.hostname)) {
  console.log(`Refusing: ${url.hostname} is the live site. Use a preview deployment with its own test database.`);
  process.exit(1);
}
const B = url.origin;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function login(kind, id, password) {
  const r = await fetch(B + "/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, id, password }) });
  const cookie = (r.headers.get("set-cookie") || "").split(";")[0];
  if (!r.ok || !cookie) throw new Error(`${kind} login failed: HTTP ${r.status}. If this is 401 with an HTML page, the preview is behind Vercel Deployment Protection.`);
  return cookie;
}

async function hit(path, cookie) {
  const t = Date.now();
  try {
    const r = await fetch(B + path, { headers: { cookie } });
    await r.text();
    return { status: r.status, ms: Date.now() - t };
  } catch {
    return { status: 0, ms: Date.now() - t };
  }
}

function report(name, results, { maxErrorRate = 0.005, maxP95 = 1500 } = {}) {
  const ok = results.filter((r) => r.status === 200).length;
  const ms = results.map((r) => r.ms).sort((a, b) => a - b);
  const p = (q) => ms[Math.min(ms.length - 1, Math.floor(ms.length * q))] ?? 0;
  const errors = {};
  for (const r of results) if (r.status !== 200) errors[r.status] = (errors[r.status] || 0) + 1;
  const errRate = 1 - ok / results.length;
  const pass = errRate <= maxErrorRate && p(0.95) <= maxP95;
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}: ${ok}/${results.length} ok (${(errRate * 100).toFixed(2)}% errors) | median ${p(0.5)} ms | p95 ${p(0.95)} ms` +
      (Object.keys(errors).length ? ` | errors by status ${JSON.stringify(errors)}` : ""),
  );
  return pass;
}

const results = [];
const team = await login("team", teamId, teamPw);
console.log(`Logged in as ${teamId} on ${B}\n`);

// 1. Draw: 120 laptops, each polling every 3 s (staggered), for 3 minutes.
{
  console.log("Phase 1: draw, 120 laptops polling every 3 s for 3 minutes...");
  const end = Date.now() + 3 * 60_000;
  const out = [];
  await Promise.all(
    Array.from({ length: 120 }, async (_, i) => {
      await sleep((i * 3000) / 120);
      while (Date.now() < end) {
        out.push(await hit("/api/me", team));
        await sleep(3000);
      }
    }),
  );
  results.push(report("Draw (120 laptops, every 3 s)", out));
}

// 2. Burst: 150 at once.
{
  console.log("\nPhase 2: burst, 150 requests at the same moment...");
  const out = await Promise.all(Array.from({ length: 150 }, () => hit("/api/me", team)));
  results.push(report("Burst (150 at once)", out, { maxErrorRate: 0.01, maxP95: 4000 }));
}

// 3. Admin pages.
if (adminUser && adminPw) {
  console.log("\nPhase 3: 5 admin pages polling every 5 s for 1 minute...");
  const admin = await login("admin", adminUser, adminPw);
  const end = Date.now() + 60_000;
  const out = [];
  await Promise.all(
    Array.from({ length: 5 }, async (_, i) => {
      await sleep(i * 1000);
      while (Date.now() < end) {
        out.push(await hit("/api/admin/overview", admin));
        await sleep(5000);
      }
    }),
  );
  results.push(report("Admin (5 pages, every 5 s)", out));
} else {
  console.log("\nPhase 3 skipped (no admin login given).");
}

// Recovery: after a quiet spell, a brand-new login must still work.
console.log("\nWaiting 2 minutes, then trying a fresh login...");
await sleep(120_000);
try {
  await login("team", teamId, teamPw);
  console.log("PASS  Fresh login after the test");
  results.push(true);
} catch (e) {
  console.log(`FAIL  Fresh login after the test: ${e.message}`);
  results.push(false);
}

console.log(results.every(Boolean) ? "\nALL PASSED" : "\nSOMETHING FAILED: see the lines above and the doc's 'If it fails' section");
process.exit(results.every(Boolean) ? 0 : 1);
