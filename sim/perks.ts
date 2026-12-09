import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { burn } from '../src/engine/prestige';
import { createInitialState, type GameState } from '../src/engine/state';
import { hasDiscovery } from '../src/engine/unlocks';
import { createBurnDecision } from './burn';
import { arg, clock, numbers, reply, runInWorkers, workerJob } from './pool';
import {
  afterDraws,
  replaySpread,
  summarise,
  VARIANTS,
  variantName,
  withVariant,
  type Replay,
  type Variant,
} from './seedbank';
import { runSimulation } from './simulate';

/**
 * What each seed bank advantage is worth: the first run is played once per seed,
 * until the rule rate would burn it. From that same forest, each advantage alone is
 * bought just before the Fire (none for the reference), then the second run is
 * played until Pyrophytia. The hours saved against no advantage, per dormant seed
 * spent, measure its value.
 *
 * One run varies by hours with chance (the oaks' lifespans), and every advantage is
 * compared with the same reference: replay each run with the RNG moved on by a few
 * draws after the Fire (--shifts), and compare the means. One shift of eight seeds
 * takes about an hour on four cores: play the shifts in several calls, keeping the
 * first runs (--forests), then put the results together (--merge).
 * Usage: npm run sim:perks -- --seeds=1,2,3,4,5,6,7,8 --shifts=0 --forests=dir --json=out.json
 *        npm run sim:perks -- --merge=shift0.json,shift1.json
 */

type Job =
  | { readonly kind: 'first'; readonly seed: number; readonly maxSeconds: number }
  | {
      readonly kind: 'second';
      readonly seed: number;
      readonly maxSeconds: number;
      readonly file: string;
      readonly variant: Variant;
      readonly shift: number;
    };

function work(job: Job): GameState | Replay {
  if (job.kind === 'first') {
    const run = runSimulation({
      seed: job.seed,
      initial: createInitialState(job.seed),
      seconds: job.maxSeconds,
      stopWhen: createBurnDecision('rate'),
    });
    return run.final;
  }
  const forest = JSON.parse(readFileSync(job.file, 'utf8')) as GameState;
  const run = runSimulation({
    seed: job.seed,
    initial: afterDraws(burn(withVariant(forest, job.variant)), job.shift),
    seconds: job.maxSeconds,
    stopWhen: (state) => hasDiscovery(state, 'pyrophytia'),
  });
  return {
    seed: job.seed,
    variant: job.variant,
    shift: job.shift,
    pyrophytia: run.milestones.discoveries.pyrophytia,
    eras: run.milestones.eras,
    violations: run.violations.length,
  };
}

function print(replays: readonly Replay[]): void {
  const seeds = [...new Set(replays.map((r) => r.seed))].sort((a, b) => a - b);
  const shifts = [...new Set(replays.map((r) => r.shift))].sort((a, b) => a - b);
  const rows = summarise(replays, seeds).map((summary) => ({
    advantage: variantName(summary.variant),
    cost: summary.cost,
    ...Object.fromEntries(seeds.map((seed) => [`seed ${seed}`, clock(summary.bySeed[seed])])),
    'era 5': clock(summary.eras[5]),
    'era 6': clock(summary.eras[6]),
    'saved h': `${summary.meanSaved.toFixed(2)} ± ${summary.error.toFixed(2)}`,
    faster: `${summary.faster}/${seeds.length}`,
    'h per seed': summary.cost > 0 ? (summary.meanSaved / summary.cost).toFixed(2) : '',
  }));
  console.log(
    `\nSecond run to Pyrophytia, from the same Fire (rule rate), one advantage alone:` +
      ` mean of ${shifts.length} run(s) per seed, RNG moved on by ${shifts.join(', ')} draw(s)`,
  );
  console.table(rows);
  const spread = replaySpread(replays, VARIANTS[0] as Variant, seeds);
  if (Number.isFinite(spread)) {
    console.log(
      `One reference run strays ${spread.toFixed(2)} h from its seed's mean (standard deviation).`,
    );
  }
}

/** Results of several calls, the last one winning when a run was played twice. */
function merged(files: readonly string[]): Replay[] {
  const byKey = new Map<string, Replay>();
  for (const file of files) {
    for (const raw of JSON.parse(readFileSync(file, 'utf8')) as Omit<Replay, 'shift'>[]) {
      // Files written before --shifts existed hold the runs as they come.
      const replay: Replay = { shift: 0, ...raw };
      byKey.set(`${replay.seed}|${variantName(replay.variant)}|${replay.shift}`, replay);
    }
  }
  return [...byKey.values()];
}

function check(replays: readonly Replay[]): void {
  if (replays.some((r) => r.violations > 0 || r.pyrophytia === undefined)) {
    console.error('A second run broke an invariant or never reached Pyrophytia.');
    process.exitCode = 1;
  }
}

const job = workerJob<Job>();
const toMerge = arg('merge');
if (job !== undefined) {
  reply(work(job));
} else if (toMerge !== undefined) {
  const replays = merged(toMerge.split(','));
  print(replays);
  check(replays);
} else {
  const seeds = numbers(arg('seeds') ?? '1,2,3,4,5,6,7,8');
  const shifts = numbers(arg('shifts') ?? '0');
  const maxSeconds = (numbers(arg('hours') ?? '48')[0] ?? 48) * 3600;
  const script = fileURLToPath(import.meta.url);
  const dir = arg('forests') ?? mkdtempSync(join(tmpdir(), 'sylve-perks-'));
  mkdirSync(dir, { recursive: true });
  const fileOf = (seed: number): string => join(dir, `seed-${seed}.json`);
  console.log(
    `Sylve seed bank: seeds ${seeds.join(', ')}, ${VARIANTS.length} variants, RNG shifts ${shifts.join(', ')}`,
  );
  // The first runs do not depend on the seed bank: kept in --forests, they are played once.
  const missing = seeds.filter((seed) => !existsSync(fileOf(seed)));
  const firsts = await runInWorkers<Job, GameState>(
    script,
    missing.map((seed) => ({ kind: 'first', seed, maxSeconds })),
    (j) => `first run, seed ${j.seed}`,
  );
  firsts.forEach((state, i) => writeFileSync(fileOf(missing[i] as number), JSON.stringify(state)));
  const jobs: Job[] = shifts.flatMap((shift) =>
    seeds.flatMap((seed) =>
      VARIANTS.map((variant) => ({
        kind: 'second' as const,
        seed,
        maxSeconds,
        file: fileOf(seed),
        variant,
        shift,
      })),
    ),
  );
  const replays = await runInWorkers<Job, Replay>(script, jobs, (j) =>
    j.kind === 'second' ? `seed ${j.seed}, ${variantName(j.variant)}, shift ${j.shift}` : '',
  );
  print(replays);
  const json = arg('json');
  if (json !== undefined) {
    writeFileSync(json, JSON.stringify(replays, null, 2));
  }
  check(replays);
}
