import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { burn } from '../src/engine/prestige';
import { createInitialState, type GameState } from '../src/engine/state';
import { hasDiscovery } from '../src/engine/unlocks';
import { createBurnDecision } from './burn';
import { arg, clock, numbers, reply, runInWorkers, workerJob } from './pool';
import { VARIANTS, variantCost, withVariant, type Variant } from './seedbank';
import { runSimulation } from './simulate';

/**
 * What each seed bank advantage is worth: the first run is played once per seed,
 * until the rule rate would burn it. From that same forest, each advantage alone is
 * bought just before the Fire (none for the reference), then the second run is
 * played until Pyrophytia. The hours saved against no advantage, per dormant seed
 * spent, measure its value. Seeds differ a lot (oak lifespans): use eight.
 * Usage: npm run sim:perks -- --seeds=1,2,3,4,5,6,7,8 --hours=48
 */

type Job =
  | { readonly kind: 'first'; readonly seed: number; readonly maxSeconds: number }
  | {
      readonly kind: 'second';
      readonly seed: number;
      readonly maxSeconds: number;
      readonly file: string;
      readonly variant: Variant;
    };

interface SecondResult {
  readonly seed: number;
  readonly variant: Variant;
  /** Seconds to Pyrophytia, or undefined if the cap came first. */
  readonly pyrophytia: number | undefined;
  readonly eras: Partial<Record<number, number>>;
  readonly violations: number;
}

function work(job: Job): GameState | SecondResult {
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
    initial: burn(withVariant(forest, job.variant)),
    seconds: job.maxSeconds,
    stopWhen: (state) => hasDiscovery(state, 'pyrophytia'),
  });
  return {
    seed: job.seed,
    variant: job.variant,
    pyrophytia: run.milestones.discoveries.pyrophytia,
    eras: run.milestones.eras,
    violations: run.violations.length,
  };
}

const name = ({ perk, levels }: Variant): string =>
  perk === null ? 'none' : levels > 1 ? `${perk} ×${levels}` : perk;

const mean = (values: readonly number[]): number =>
  values.reduce((sum, v) => sum + v, 0) / Math.max(1, values.length);

function print(results: readonly SecondResult[], seeds: readonly number[]): void {
  const at = (variant: Variant, seed: number): SecondResult | undefined =>
    results.find((r) => r.seed === seed && name(r.variant) === name(variant));
  const rows = VARIANTS.map((variant) => {
    const saved = seeds.map((seed) => {
      const base = at(VARIANTS[0] as Variant, seed)?.pyrophytia;
      const mine = at(variant, seed)?.pyrophytia;
      return base === undefined || mine === undefined ? Number.NaN : (base - mine) / 3600;
    });
    const cost = variantCost(variant);
    const eraMean = (era: number): string =>
      clock(mean(seeds.map((seed) => at(variant, seed)?.eras[era] ?? Number.NaN)));
    return {
      advantage: name(variant),
      cost,
      ...Object.fromEntries(
        seeds.map((seed) => [`seed ${seed}`, clock(at(variant, seed)?.pyrophytia)]),
      ),
      'era 5': eraMean(5),
      'era 6': eraMean(6),
      'saved h': mean(saved).toFixed(2),
      'min–max': `${Math.min(...saved).toFixed(1)} – ${Math.max(...saved).toFixed(1)}`,
      'h per seed': cost > 0 ? (mean(saved) / cost).toFixed(2) : '',
    };
  });
  console.log('\nSecond run to Pyrophytia, from the same Fire (rule rate), one advantage alone');
  console.table(rows);
}

const job = workerJob<Job>();
if (job !== undefined) {
  reply(work(job));
} else {
  const seeds = numbers(arg('seeds') ?? '1,2,3,4,5,6,7,8');
  const maxSeconds = (numbers(arg('hours') ?? '48')[0] ?? 48) * 3600;
  const script = fileURLToPath(import.meta.url);
  console.log(`Sylve seed bank: seeds ${seeds.join(', ')}, ${VARIANTS.length} variants`);
  const firsts = await runInWorkers<Job, GameState>(
    script,
    seeds.map((seed) => ({ kind: 'first', seed, maxSeconds })),
    (j) => `first run, seed ${j.seed}`,
  );
  const dir = mkdtempSync(join(tmpdir(), 'sylve-perks-'));
  const files = firsts.map((state, i) => {
    const file = join(dir, `seed-${seeds[i]}.json`);
    writeFileSync(file, JSON.stringify(state));
    return file;
  });
  const jobs: Job[] = seeds.flatMap((seed, i) =>
    VARIANTS.map((variant) => ({
      kind: 'second' as const,
      seed,
      maxSeconds,
      file: files[i] as string,
      variant,
    })),
  );
  const results = await runInWorkers<Job, SecondResult>(script, jobs, (j) =>
    j.kind === 'second' ? `seed ${j.seed}, ${name(j.variant)}` : '',
  );
  print(results, seeds);
  const json = arg('json');
  if (json !== undefined) {
    writeFileSync(json, JSON.stringify(results, null, 2));
  }
  if (results.some((r) => r.violations > 0 || r.pyrophytia === undefined)) {
    console.error('A second run broke an invariant or never reached Pyrophytia.');
    process.exitCode = 1;
  }
}
