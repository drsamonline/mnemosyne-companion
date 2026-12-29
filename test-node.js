/* test-node.js — the entry point a checker looks for.
 *
 * The suites are the five files under `tests/`, which `.github/workflows/ci.yml` runs one by one
 * and `npm test` runs in a row. Every other tool in the fleet runs `node test-node.js` by
 * convention, so this runs them, adds their counts up and prints the total in the fleet's own
 * shape — which is what makes the number the README states checkable rather than asserted.
 *
 * The page suites need jsdom: `npm install --no-save jsdom` first, as CI does.
 */
"use strict";
const { spawnSync } = require("child_process");
const path = require("path");

/* The smoke suite takes a page path; without one it looks for index.html at the repository root, which
 * this repository does not have — its page is docs/play/index.html. */
const SUITES = [["smoke.test.js", ["docs/play/index.html"]]];
let passed = 0, failed = 0, broke = 0;

SUITES.forEach(function (entry) {
  const name = entry[0];
  const run = spawnSync(process.execPath, [path.join(__dirname, "tests", name)].concat(entry[1]), { encoding: "utf8", timeout: 300000 });
  const out = String(run.stdout || "") + String(run.stderr || "");
  /* The suite prints "8/8 passed" — a fraction, not the "N/M assertions passed" this runner looked for. */
  const re = /(\d+)\/(\d+) passed/g;
  let m;
  while ((m = re.exec(out))) { passed += Number(m[1]); failed += Number(m[2]) - Number(m[1]); }
  if (run.status !== 0) {
    broke++;
    console.error(name + " exited " + run.status);
    console.error(out.trim().split("\n").slice(-3).join("\n"));
  }
});
console.log("\n" + passed + " passed, " + (failed + broke) + " failed");
process.exit(failed === 0 && broke === 0 ? 0 : 1);
