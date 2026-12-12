import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { hasDiscovery } from '../src/engine/unlocks';
import { arg, clock, numbers, reply, runInWorkers, workerJob } from './pool';
import { runSimulation } from './simulate';
import { ACTIVE_PLAYER, ATTENTIVE_PLAYER } from './strategy';

/**
 * What catching every rare event is worth. Each seed's first run is played twice: by the
 * reference player, who never clicks one, and by an attentive one, who catches each as
 * soon as it appears. Target (docs/design.md): the attentive player's Pyrophytia comes at
 * most 10% sooner, on the mean of the seeds where both players get there. Both runs stop
 * at Pyrophytia.
 * Usage: npm run sim:windfalls -- --seeds=1,2,3,4,5,6,7,8 --hours=54 --json=windfalls.json
 */

/** The attentive player may be this much faster, no more: a bonus, not a need. */
const MAX_GAIN = 0.1;

interface Job {
  readonly seed: number;
  readonly attentive: boolean;
  readonly seconds: number;
}

interface Result extends Job {
  readonly era5: number | undefined;
  readonly era6: number | undefined;
  readonly pyrophytia: number | undefined;
  readonly caught: number;
  readonly seen: number;
  readonly violations: number;
}

function work({ seed, attentive, seconds }: Job): Result {
  const report = runSimulation({
    seed,
    seconds,
    profile: attentive ? ATTENTIVE_PLAYER : ACTIVE_PLAYER,
    stopWhen: (state) => hasDiscovery(state, 'pyrophytia'),
  });
  const { eras, discoveries } = report.milestones;
  return {
    seed,
    attentive,
    seconds,
    era5: eras[5],
    era6: eras[6],
    pyrophytia: discoveries.pyrophytia,
    caught: report.windfallsCaught,
    seen: report.final.windfallCount,
    violations: report.violations.length,
  };
}

/** How much sooner the attentive player gets there (0.05: 5% sooner). */
function gain(idle: number | undefined, attentive: number | undefined): number | undefined {
  return idle === undefined || attentive === undefined ? undefined : 1 - attentive / idle;
}

const percent = (value: number | undefined): string =>
  value === undefined ? '—' : `${(value * 100).toFixed(1)}%`;

const job = workerJob<Job>();
if (job !== undefined) {
  reply(work(job));
} else {
  const seeds = numbers(arg('seeds') ?? '1,2,3,4,5,6,7,8');
  // The slowest first runs reach Pyrophytia near 48 h 30 (seeds 12 and 14).
  const seconds = (numbers(arg('hours') ?? '54')[0] ?? 54) * 3600;
  console.log(`Sylve rare events: seeds ${seeds.join(', ')}, first run, up to Pyrophytia`);
  const jobs: Job[] = seeds.flatMap((seed) => [
    { seed, attentive: false, seconds },
    { seed, attentive: true, seconds },
  ]);
  const results = await runInWorkers<Job, Result>(
    fileURLToPath(import.meta.url),
    jobs,
    (j) => `seed ${j.seed}, ${j.attentive ? 'attentive' : 'reference'}`,
  );
  const pairs = seeds.map((seed) => ({
    seed,
    idle: results.find((r) => r.seed === seed && !r.attentive),
    attentive: results.find((r) => r.seed === seed && r.attentive),
  }));
  console.table(
    pairs.map(({ seed, idle, attentive }) => ({
      seed,
      'era V': `${clock(idle?.era5)} → ${clock(attentive?.era5)}`,
      'era VI': `${clock(idle?.era6)} → ${clock(attentive?.era6)}`,
      pyrophytia: `${clock(idle?.pyrophytia)} → ${clock(attentive?.pyrophytia)}`,
      sooner: percent(gain(idle?.pyrophytia, attentive?.pyrophytia)),
      caught: attentive?.caught ?? 0,
    })),
  );
  /** Mean gain over the seeds where both players got there, and how many they are. */
  const meanOf = (
    key: 'era5' | 'era6' | 'pyrophytia',
  ): { value: number | undefined; n: number } => {
    const known = pairs
      .map((p) => gain(p.idle?.[key], p.attentive?.[key]))
      .filter((v): v is number => v !== undefined);
    const value =
      known.length > 0 ? known.reduce((sum, v) => sum + v, 0) / known.length : undefined;
    return { value, n: known.length };
  };
  const line = (label: string, key: 'era5' | 'era6' | 'pyrophytia'): string => {
    const { value, n } = meanOf(key);
    return `${label} ${percent(value)} (${n} of ${seeds.length} seeds)`;
  };
  const pyro = meanOf('pyrophytia').value;
  console.log(
    `Mean, sooner for the attentive player: ${line('era V', 'era5')}, ${line('era VI', 'era6')}, ` +
      `${line('Pyrophytia', 'pyrophytia')}; at most ${percent(MAX_GAIN)}`,
  );
  const stalled = results.filter((r) => r.pyrophytia === undefined);
  if (stalled.length > 0) {
    console.log(
      `Never reached Pyrophytia: ${stalled
        .map((r) => `seed ${r.seed} (${r.attentive ? 'attentive' : 'reference'})`)
        .join(', ')}`,
    );
  }
  const json = arg('json');
  if (json !== undefined) {
    writeFileSync(json, JSON.stringify(results, null, 2));
  }
  if (results.some((r) => r.violations > 0)) {
    console.error('Broken invariants in some runs.');
    process.exitCode = 1;
  }
  if (pyro === undefined || pyro > MAX_GAIN) {
    console.error('The attentive player is too far ahead, or no seed reached Pyrophytia twice.');
    process.exitCode = 1;
  }
}
