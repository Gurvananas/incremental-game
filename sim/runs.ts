import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { ERAS } from '../src/data/eras';
import { BURN_RULES, type BurnRuleId } from './burn';
import { runCampaign, type RunReport } from './campaign';
import { checkCampaigns, RUN_HOURS } from './targets';

/**
 * Several runs in a row, each ended by a Fire: how fast the runs after the first go.
 * Each seed and rule is a campaign of its own, played in parallel (one process each).
 * Usage: npm run sim:runs -- --seeds=1,2,3,4 --runs=5 --rules=rate,early --hours=48 --json=out.json
 * Re-check saved results without playing again: npm run sim:runs -- --check=out.json
 * Fails on a broken invariant, a run that cannot burn, or a guardrail of sim/targets.ts
 * (run times of the rule rate; an early Fire must give less Ash per hour, when both rules ran).
 */

interface Job {
  readonly seed: number;
  readonly rule: BurnRuleId;
}

interface JobResult extends Job {
  readonly runs: readonly RunReport[];
}

function arg(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((a) => a.startsWith(prefix))?.slice(prefix.length);
}

function numbers(raw: string): number[] {
  return raw.split(',').map((part) => {
    const value = Number(part);
    if (!Number.isFinite(value)) {
      throw new Error(`Not a number: ${part}`);
    }
    return value;
  });
}

function rules(raw: string): BurnRuleId[] {
  return raw.split(',').map((part) => {
    const rule = BURN_RULES.find((id) => id === part);
    if (rule === undefined) {
      throw new Error(`Unknown rule ${part} (expected ${BURN_RULES.join(', ')})`);
    }
    return rule;
  });
}

const seeds = numbers(arg('seeds') ?? '1,2,3,4');
const ruleList = rules(arg('rules') ?? 'rate');
const runs = numbers(arg('runs') ?? '5')[0] ?? 5;
const maxSeconds = (numbers(arg('hours') ?? '48')[0] ?? 48) * 3600;
const json = arg('json');

/** In a worker: play one campaign and print it as JSON. */
function work(job: Job): void {
  const { runs: reports } = runCampaign({ seed: job.seed, runs, rule: job.rule, maxSeconds });
  process.stdout.write(JSON.stringify({ ...job, runs: reports } satisfies JobResult));
}

function runWorker(job: Job): Promise<JobResult> {
  const args = [
    ...process.execArgv,
    fileURLToPath(import.meta.url),
    `--worker=${job.seed}:${job.rule}`,
    `--runs=${runs}`,
    `--hours=${maxSeconds / 3600}`,
  ];
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => (out += chunk));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve(JSON.parse(out) as JobResult);
      } else {
        reject(new Error(`seed ${job.seed}, rule ${job.rule}: worker exited with ${code}`));
      }
    });
  });
}

async function runAll(jobs: readonly Job[]): Promise<JobResult[]> {
  const results: JobResult[] = [];
  let nextJob = 0;
  const lane = async (): Promise<void> => {
    while (nextJob < jobs.length) {
      const job = jobs[nextJob++];
      if (job !== undefined) {
        const result = await runWorker(job);
        console.error(`done: seed ${job.seed}, rule ${job.rule}`);
        results.push(result);
      }
    }
  };
  const lanes = Math.max(1, Math.min(availableParallelism(), jobs.length));
  await Promise.all(Array.from({ length: lanes }, lane));
  return results;
}

const clock = (seconds: number | undefined): string =>
  seconds === undefined
    ? '—'
    : `${Math.floor(seconds / 3600)}h${String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')}`;

function print(result: JobResult): void {
  console.log(`\nSeed ${result.seed}, rule ${result.rule} (cap ${maxSeconds / 3600} h)`);
  console.table(
    result.runs.map((run) => ({
      run: run.index,
      fire: run.burned ? `${clock(run.seconds)}${run.ruleBurned ? '' : ' (cap)'}` : 'none',
      ...Object.fromEntries(
        ERAS.filter((era) => era > 1).map((era) => [`era ${era}`, clock(run.milestones.eras[era])]),
      ),
      pyro: clock(run.milestones.discoveries.pyrophytia),
      ash: run.ash,
      'total ash': run.totalAsh,
      seeds: run.dormantSeeds,
      species: run.species,
      biomass: Math.round(run.biomass),
      wait: clock(run.milestones.longestWait),
    })),
  );
  for (const run of result.runs) {
    const perks = Object.entries(run.perksBought)
      .map(([id, levels]) => (levels > 1 ? `${id} ×${levels}` : id))
      .join(', ');
    console.log(`  after fire ${run.index}: ${perks || 'nothing'} (${run.unspentSeeds} left)`);
  }
}

const worker = arg('worker');
const saved = arg('check');
if (saved !== undefined) {
  report(JSON.parse(readFileSync(saved, 'utf8')) as JobResult[]);
} else if (worker !== undefined) {
  const [seed, rule] = worker.split(':');
  work({ seed: Number(seed), rule: rules(rule ?? '')[0] ?? 'rate' });
} else {
  const jobs = ruleList.flatMap((rule) => seeds.map((seed) => ({ seed, rule })));
  console.log(
    `Sylve campaigns: ${runs} runs, seeds ${seeds.join(', ')}, rules ${ruleList.join(', ')}`,
  );
  const results = await runAll(jobs);
  if (json !== undefined) {
    writeFileSync(json, JSON.stringify(results, null, 2));
  }
  report(results);
  if (json !== undefined) {
    console.log(`\nWritten to ${json}`);
  }
}

function report(results: JobResult[]): void {
  results.sort((a, b) => a.rule.localeCompare(b.rule) || a.seed - b.seed);
  results.forEach(print);
  const broken = results.flatMap((result) =>
    result.runs
      .filter((run) => !run.burned || run.violations.length > 0)
      .map((run) => `seed ${result.seed}, rule ${result.rule}, run ${run.index}`),
  );
  if (broken.length > 0) {
    console.error(`\nNo Fire or a broken invariant in: ${broken.join('; ')}`);
    process.exitCode = 1;
  }
  const checks = checkCampaigns(results);
  if (checks.length > 0) {
    const runs = Object.entries(RUN_HOURS)
      .map(([index, [from, to]]) => `run ${index} ${from}-${to} h`)
      .join(', ');
    console.log(`\nGuardrails (rule rate: ${runs}; no runaway; early loses)`);
    for (const check of checks) {
      console.log(`${check.ok ? 'ok  ' : 'FAIL'} ${check.label.padEnd(50)} (${check.detail})`);
    }
    if (checks.some((check) => !check.ok)) {
      process.exitCode = 1;
    }
  }
}
