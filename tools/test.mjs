// Runs the tests, a run for every processor at the same time: `npm test`.
//
// Most of the time goes into tests that look at every shape of the library.
// Each run takes its part of the library in those (tests/shard.mjs says which
// tests they are), the slow tests that cannot be cut are handed to the runs
// after the first, and the first run has all the others. One processor, or
// BPS_RUNS=1: one run with everything, as "node --test tests/*.test.mjs" does.
//
//   npm test                  every test
//   npm test -- "morph"       the tests with that in their name (one run)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHARED_OUT, HANDED_ON } from '../tests/shard.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = fs.readdirSync(path.join(root, 'tests')).filter((f) => f.endsWith('.test.mjs')).sort().map((f) => path.join('tests', f));
const only = process.argv.slice(2).join(' ').trim();
const runs = only ? 1 : Math.max(1, Math.min(8, Number(process.env.BPS_RUNS) || os.availableParallelism()));
const exactly = (name) => `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`;

/** What the run `k` of `runs` is started with. */
function argsOf(k) {
  const args = ['--test', '--test-reporter=spec'];
  if (only) return [...args, `--test-name-pattern=${only}`, ...files];
  if (runs === 1) return [...args, ...files];
  // the slow tests that are not cut: run 1 has the first, run 2 the second, and so on round the runs after the first
  const handed = (run) => HANDED_ON.filter((_, i) => 1 + (i % (runs - 1)) === run);
  if (k === 0) return [...args, ...HANDED_ON.map((name) => `--test-skip-pattern=${exactly(name)}`), ...files];
  return [...args, ...[...SHARED_OUT, ...handed(k)].map((name) => `--test-name-pattern=${exactly(name)}`), ...files];
}

const started = Date.now();
const logs = fs.mkdtempSync(path.join(os.tmpdir(), 'bps-tests-'));
const results = await Promise.all(Array.from({ length: runs }, (_, k) => new Promise((resolve) => {
  const log = path.join(logs, `run-${k + 1}.log`);
  const out = fs.createWriteStream(log);
  const child = spawn(process.execPath, argsOf(k), { cwd: root, env: { ...process.env, BPS_SHARD: `${k}/${runs}` }, stdio: ['ignore', 'pipe', 'pipe'] });
  let text = '';
  for (const stream of [child.stdout, child.stderr]) {
    stream.on('data', (data) => {
      text += data;
      out.write(data);
      if (runs === 1) process.stdout.write(data); // (one run: its words as they come)
    });
  }
  child.on('close', (code) => { out.end(); resolve({ k, code, text, log }); });
})));

const number = (text, what) => Number((new RegExp(`^ℹ ${what} (\\d+)`, 'm').exec(text) || [0, 0])[1]);
let failed = 0;
for (const { k, code, text, log } of results) {
  const [pass, fail] = [number(text, 'pass'), number(text, 'fail') + number(text, 'cancelled')];
  failed += fail + (code && !fail ? 1 : 0);
  if (runs > 1) console.log(`run ${k + 1} of ${runs}: ${pass} passed, ${fail} failed${code && !fail ? ` (it ended with ${code})` : ''}`);
  if (code && runs > 1) {
    // what went wrong, as the run said it
    const at = text.indexOf('✖ failing tests:');
    console.log(at >= 0 ? text.slice(at) : text.slice(-4000));
    console.log(`(all of it: ${log})`);
  }
}
const seconds = Math.round((Date.now() - started) / 1000);
console.log(`${failed ? 'FAILED' : 'All passed'}: ${runs} run${runs > 1 ? 's' : ''}, ${Math.floor(seconds / 60)} min ${seconds % 60} s.${failed ? '' : ` (What every run said: ${logs})`}`);
process.exit(failed ? 1 : 0);
