import { getFireGains } from '../src/engine/prestige';
import { runSimulation } from './simulate';

/**
 * The late game, measured on a whole first run (about 40 hours of play, a few
 * minutes to simulate). Too slow for every test run: CI runs it as its own job.
 * Targets from docs/design.md: Era VI from about 20 h, the Fire worth it around 40 h.
 * Usage: npm run sim:long
 */
const HOURS = 45;

/** A Fire at the end of the run must be worth it: at least this much Ash. */
const MIN_ASH = 20;

interface Target {
  readonly label: string;
  readonly seconds: number | undefined;
  readonly fromHours: number;
  readonly toHours: number;
}

const report = runSimulation({ seed: 1, seconds: HOURS * 3600 });
const { milestones } = report;
const targets: Target[] = [
  { label: 'Era V (Canopy)', seconds: milestones.eras[5], fromHours: 6, toHours: 10 },
  // From 17 h: since lightning spares the last plantation of a kind, seed 1 reaches
  // Era VI at 17 h 49 instead of 18 h 48 (docs/decisions.md, 2026-12-10).
  { label: 'Era VI (Memory of rings)', seconds: milestones.eras[6], fromHours: 17, toHours: 24 },
  // From 33 h: since the simulated player buys water first when plants go short, seed 1
  // reaches Pyrophytia at 34 h 31 instead of 35 h 47, the fastest of seeds 1 to 8, whose
  // mean stays near 40 h (docs/decisions.md, 2026-12-12).
  {
    label: 'Pyrophytia (a Fire worth it)',
    seconds: milestones.discoveries.pyrophytia,
    fromHours: 33,
    toHours: 45,
  },
];

const clock = (seconds: number | undefined): string =>
  seconds === undefined
    ? 'not reached'
    : `${Math.floor(seconds / 3600)} h ${String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')}`;

let failed = report.violations.length > 0;
console.log(`Sylve long simulation: ${HOURS} h, seed 1\n`);
for (const target of targets) {
  const hours = target.seconds === undefined ? Number.POSITIVE_INFINITY : target.seconds / 3600;
  const ok = hours >= target.fromHours && hours <= target.toHours;
  failed ||= !ok;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${target.label.padEnd(30)} ${clock(target.seconds).padEnd(12)} (target ${target.fromHours} to ${target.toHours} h)`,
  );
}
const { ash, biomass } = getFireGains(report.final);
const ashOk = ash >= MIN_ASH;
failed ||= !ashOk;
console.log(
  `${ashOk ? 'ok  ' : 'FAIL'} ${'Ash of a Fire at the end'.padEnd(30)} ${String(ash).padEnd(12)} (biomass ${Math.round(biomass)}, target at least ${MIN_ASH})`,
);
if (report.violations.length > 0) {
  console.error(
    `${report.violations.length} invariant violation(s), first: ${report.violations[0]}`,
  );
}
process.exitCode = failed ? 1 : 0;
