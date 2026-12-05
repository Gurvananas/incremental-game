import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';

/** Shared plumbing of the long simulation scripts: arguments, clock, and worker processes. */

export function arg(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((a) => a.startsWith(prefix))?.slice(prefix.length);
}

export function numbers(raw: string): number[] {
  return raw.split(',').map((part) => {
    const value = Number(part);
    if (!Number.isFinite(value)) {
      throw new Error(`Not a number: ${part}`);
    }
    return value;
  });
}

/** Real seconds as hours and minutes, e.g. 4h05. */
export function clock(seconds: number | undefined): string {
  return seconds === undefined || !Number.isFinite(seconds)
    ? '—'
    : `${Math.floor(seconds / 3600)}h${String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')}`;
}

/** The job given to this process, when it was started as a worker. */
export function workerJob<Job>(): Job | undefined {
  const raw = arg('job');
  return raw === undefined ? undefined : (JSON.parse(raw) as Job);
}

/** In a worker: hands the result back to the parent process. */
export function reply(result: unknown): void {
  process.stdout.write(JSON.stringify(result));
}

function runWorker<Job, Result>(script: string, job: Job): Promise<Result> {
  const args = [...process.execArgv, script, `--job=${JSON.stringify(job)}`];
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => (out += chunk));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve(JSON.parse(out) as Result);
      } else {
        reject(new Error(`worker ${JSON.stringify(job)} exited with ${code}`));
      }
    });
  });
}

/**
 * Plays each job in a worker process running `script` (one per core at most),
 * and returns the results in the order of the jobs.
 */
export async function runInWorkers<Job, Result>(
  script: string,
  jobs: readonly Job[],
  label: (job: Job) => string,
): Promise<Result[]> {
  const results: Result[] = new Array<Result>(jobs.length);
  let next = 0;
  const lane = async (): Promise<void> => {
    while (next < jobs.length) {
      const index = next++;
      const job = jobs[index] as Job;
      results[index] = await runWorker<Job, Result>(script, job);
      console.error(`done: ${label(job)}`);
    }
  };
  const lanes = Math.max(1, Math.min(availableParallelism(), jobs.length));
  await Promise.all(Array.from({ length: lanes }, lane));
  return results;
}
