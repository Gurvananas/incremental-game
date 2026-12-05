import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLANTS, PLANT_IDS } from '../src/data/plants';
import { TRIAL_GOAL_ERA, TRIAL_IDS, TRIALS, type TrialId } from '../src/data/trials';
import { burn } from '../src/engine/prestige';
import { createInitialState, type GameState } from '../src/engine/state';
import { getEra, hasDiscovery } from '../src/engine/unlocks';
import { createBurnDecision } from './burn';
import { runCampaign } from './campaign';
import { arg, clock, numbers, reply, runInWorkers, workerJob } from './pool';
import { withVariant } from './seedbank';
import { runSimulation } from './simulate';

/**
 * Can each trial be won, and how long does it take? From the same forest, about to
 * burn, the next run is played free and under each trial, until the trial's goal era.
 * Two moments: fire1 (the first Fire, controlled fires given) and fire4 (the bot buys
 * controlled fires after its third Fire, so its first trial comes at the fourth).
 * A trial constrains the whole run, up to the next Fire: --until=pyrophytia plays on
 * to the discovery that makes a Fire worth it (and measures what the trial costs).
 * Usage: npm run sim:trials -- --seeds=1,2,3,4 --moments=fire1,fire4 --until=era5 --hours=24
 */

const MOMENTS = ['fire1', 'fire4'] as const;
type Moment = (typeof MOMENTS)[number];

const GOALS = ['era5', 'pyrophytia'] as const;
type Goal = (typeof GOALS)[number];

function pick<T extends string>(raw: string, options: readonly T[]): T[] {
  return raw.split(',').map((part) => {
    const found = options.find((option) => option === part);
    if (found === undefined) {
      throw new Error(`Unknown ${part} (expected ${options.join(', ')})`);
    }
    return found;
  });
}

/** Rule rate before the trial; a run longer than this never burns on its own. */
const CAMPAIGN_CAP = 48 * 3600;

type Job =
  | { readonly kind: 'forest'; readonly seed: number; readonly moment: Moment }
  | {
      readonly kind: 'trial';
      readonly seed: number;
      readonly moment: Moment;
      readonly file: string;
      readonly trial: TrialId | null;
      readonly goal: Goal;
      readonly maxSeconds: number;
    };

interface TrialResult {
  readonly seed: number;
  readonly moment: Moment;
  readonly trial: TrialId | null;
  /** Seconds to the goal (Era V or Pyrophytia), or undefined if the cap came first. */
  readonly goal: number | undefined;
  readonly eras: Partial<Record<number, number>>;
  readonly won: boolean;
  /** Banned species that came anyway, and tree kinds planted (monoculture: one at most). */
  readonly bannedSeen: readonly string[];
  readonly treeKinds: number;
  readonly violations: number;
}

/** The forest about to burn at that moment, with controlled fires owned. */
function forestAt(seed: number, moment: Moment): GameState {
  const decide = createBurnDecision('rate');
  if (moment === 'fire1') {
    const run = runSimulation({
      seed,
      initial: createInitialState(seed),
      seconds: CAMPAIGN_CAP,
      stopWhen: decide,
    });
    return withVariant(run.final, { perk: 'controlledFires', levels: 1 });
  }
  const { next } = runCampaign({ seed, runs: 3, rule: 'rate', maxSeconds: CAMPAIGN_CAP });
  return runSimulation({ seed, initial: next, seconds: CAMPAIGN_CAP, stopWhen: decide }).final;
}

function work(job: Job): GameState | TrialResult {
  if (job.kind === 'forest') {
    return forestAt(job.seed, job.moment);
  }
  const forest = JSON.parse(readFileSync(job.file, 'utf8')) as GameState;
  const start = burn(forest, job.trial);
  if (start.trial !== job.trial) {
    throw new Error(`seed ${job.seed}, ${job.moment}: cannot start ${job.trial}`);
  }
  const run = runSimulation({
    seed: job.seed,
    initial: start,
    seconds: job.maxSeconds,
    stopWhen: (state) =>
      job.goal === 'era5' ? getEra(state) >= TRIAL_GOAL_ERA : hasDiscovery(state, 'pyrophytia'),
  });
  const banned = job.trial === null ? [] : TRIALS[job.trial].banned;
  return {
    seed: job.seed,
    moment: job.moment,
    trial: job.trial,
    goal:
      job.goal === 'era5'
        ? run.milestones.eras[TRIAL_GOAL_ERA]
        : run.milestones.discoveries.pyrophytia,
    eras: run.milestones.eras,
    won: job.trial !== null && run.final.legacy.trials.includes(job.trial),
    bannedSeen: banned.filter((id) => run.milestones.species[id] !== undefined),
    treeKinds: PLANT_IDS.filter(
      (id) => PLANTS[id].crown > 0 && PLANTS[id].fromOld === null && run.final.plants[id] > 0,
    ).length,
    violations: run.violations.length,
  };
}

const mean = (values: readonly number[]): number =>
  values.reduce((sum, v) => sum + v, 0) / Math.max(1, values.length);

function print(
  results: readonly TrialResult[],
  seeds: readonly number[],
  moments: readonly Moment[],
  goal: Goal,
): void {
  for (const moment of moments) {
    const at = (trial: TrialId | null, seed: number): TrialResult | undefined =>
      results.find((r) => r.moment === moment && r.trial === trial && r.seed === seed);
    const rows = [null, ...TRIAL_IDS].map((trial) => {
      const ratios = seeds.map((seed) => {
        const free = at(null, seed)?.goal;
        const mine = at(trial, seed)?.goal;
        return free === undefined || mine === undefined ? Number.NaN : mine / free;
      });
      const mine = seeds.map((seed) => at(trial, seed));
      return {
        run: trial ?? 'free',
        ...Object.fromEntries(seeds.map((seed) => [`seed ${seed}`, clock(at(trial, seed)?.goal)])),
        'era 4': clock(mean(mine.map((r) => r?.eras[4] ?? Number.NaN))),
        'era 5': clock(mean(mine.map((r) => r?.eras[5] ?? Number.NaN))),
        'era 6': clock(mean(mine.map((r) => r?.eras[6] ?? Number.NaN))),
        'vs free': `×${mean(ratios).toFixed(2)}`,
        won: trial === null ? '' : `${mine.filter((r) => r?.won).length}/${seeds.length}`,
        'banned seen': [...new Set(mine.flatMap((r) => r?.bannedSeen ?? []))].join(', '),
        'tree kinds': [...new Set(mine.map((r) => r?.treeKinds))].join(', '),
      };
    });
    const until = goal === 'era5' ? `Era ${TRIAL_GOAL_ERA}` : 'Pyrophytia';
    console.log(`\n${moment}: next run to ${until}, free or under each trial`);
    console.table(rows);
  }
}

const job = workerJob<Job>();
if (job !== undefined) {
  reply(work(job));
} else {
  const seeds = numbers(arg('seeds') ?? '1,2,3,4');
  const moments = pick(arg('moments') ?? MOMENTS.join(','), MOMENTS);
  const goal = pick(arg('until') ?? 'era5', GOALS)[0] ?? 'era5';
  const maxSeconds = (numbers(arg('hours') ?? (goal === 'era5' ? '24' : '48'))[0] ?? 24) * 3600;
  const script = fileURLToPath(import.meta.url);
  console.log(
    `Sylve trials: seeds ${seeds.join(', ')}, moments ${moments.join(', ')}, until ${goal}`,
  );
  const places = moments.flatMap((moment) => seeds.map((seed) => ({ seed, moment })));
  const forests = await runInWorkers<Job, GameState>(
    script,
    places.map((p) => ({ kind: 'forest', ...p })),
    (j) => `forest, seed ${j.seed}, ${j.moment}`,
  );
  const dir = mkdtempSync(join(tmpdir(), 'sylve-trials-'));
  const jobs: Job[] = places.flatMap((place, i) => {
    const file = join(dir, `${place.moment}-${place.seed}.json`);
    writeFileSync(file, JSON.stringify(forests[i]));
    return [null, ...TRIAL_IDS].map((trial) => ({
      kind: 'trial' as const,
      ...place,
      file,
      trial,
      goal,
      maxSeconds,
    }));
  });
  const results = await runInWorkers<Job, TrialResult>(script, jobs, (j) =>
    j.kind === 'trial' ? `seed ${j.seed}, ${j.moment}, ${j.trial ?? 'free'}` : '',
  );
  print(results, seeds, moments, goal);
  const json = arg('json');
  if (json !== undefined) {
    writeFileSync(json, JSON.stringify(results, null, 2));
  }
  const broken = results.filter(
    (r) =>
      r.violations > 0 ||
      r.bannedSeen.length > 0 ||
      (r.trial === 'monoculture' && r.treeKinds > 1) ||
      (r.trial !== null && r.eras[TRIAL_GOAL_ERA] !== undefined && !r.won),
  );
  if (broken.length > 0) {
    console.error(`A trial broke its rules in ${broken.length} run(s).`);
    process.exitCode = 1;
  }
}
