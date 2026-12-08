import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ERAS } from '../src/data/eras';
import { BURN_RULES, type BurnRuleId } from './burn';
import { runCampaign, type RunReport } from './campaign';
import { arg, clock, numbers, reply, runInWorkers, workerJob } from './pool';
import { checkCampaigns, RUN_HOURS, SEED_MARGIN, TARGET_SEEDS } from './targets';

/**
 * Several runs in a row, each ended by a Fire: how fast the runs after the first go.
 * Each seed and rule is a campaign of its own, played in parallel (one process each).
 * Usage: npm run sim:runs -- --seeds=1,2,3,4,5,6,7,8 --runs=5 --rules=rate,early --hours=48 --json=out.json
 * Re-check saved results without playing again: npm run sim:runs -- --check=out.json
 * Fails on a broken invariant, a run that cannot burn, or a target of sim/targets.ts
 * (mean run times of the rule rate over the seeds, a wide safety net for each seed;
 * an early Fire must give less Ash per hour, when both rules ran).
 * The targets are set for the mean of seeds 1 to 8.
 */

interface Job {
  readonly seed: number;
  readonly rule: BurnRuleId;
  readonly runs: number;
  readonly maxSeconds: number;
}

interface JobResult {
  readonly seed: number;
  readonly rule: BurnRuleId;
  readonly runs: readonly RunReport[];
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

const seeds = numbers(arg('seeds') ?? TARGET_SEEDS.join(','));
const ruleList = rules(arg('rules') ?? 'rate');
const runs = numbers(arg('runs') ?? '5')[0] ?? 5;
const maxSeconds = (numbers(arg('hours') ?? '48')[0] ?? 48) * 3600;
const json = arg('json');

/** In a worker: play one campaign. */
function work({ seed, rule, runs: count, maxSeconds: cap }: Job): JobResult {
  const { runs: reports } = runCampaign({ seed, runs: count, rule, maxSeconds: cap });
  return { seed, rule, runs: reports };
}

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

const worker = workerJob<Job>();
const saved = arg('check');
if (saved !== undefined) {
  report(JSON.parse(readFileSync(saved, 'utf8')) as JobResult[]);
} else if (worker !== undefined) {
  reply(work(worker));
} else {
  const jobs: Job[] = ruleList.flatMap((rule) =>
    seeds.map((seed) => ({ seed, rule, runs, maxSeconds })),
  );
  console.log(
    `Sylve campaigns: ${runs} runs, seeds ${seeds.join(', ')}, rules ${ruleList.join(', ')}`,
  );
  const results = await runInWorkers<Job, JobResult>(
    fileURLToPath(import.meta.url),
    jobs,
    (job) => `seed ${job.seed}, rule ${job.rule}`,
  );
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
    console.log(
      `\nTargets on the mean of the seeds, set for seeds ${TARGET_SEEDS.join(', ')} (rule rate: ${runs}; each run shorter; no runaway)`,
    );
    console.log(
      `Each seed: within its run's hours widened by ${SEED_MARGIN * 100} %; early loses to rate`,
    );
    for (const check of checks) {
      console.log(`${check.ok ? 'ok  ' : 'FAIL'} ${check.label.padEnd(50)} (${check.detail})`);
    }
    if (checks.some((check) => !check.ok)) {
      process.exitCode = 1;
    }
  }
}
