import { simulateWorkflow } from '@/domain/simulation/simulateWorkflow';
import { generateLargeWorkflow, largeWorkflowEvent } from '@/domain/testing/largeWorkflow';
import { validateWorkflow } from '@/domain/validation/validateWorkflow';

const RUNS = 10;

// One untimed run first, so the timings measure compiled code rather than the JIT warming up.
function measure(run: () => void): { median: number; slowest: number } {
  run();
  const durations = Array.from({ length: RUNS }, () => {
    const started = performance.now();
    run();
    return performance.now() - started;
  }).sort((a, b) => a - b);
  const middle = RUNS / 2;
  const median = ((durations[middle - 1] ?? 0) + (durations[middle] ?? 0)) / 2;
  return { median, slowest: durations.at(-1) ?? 0 };
}

const validationRows = [100, 500, 1000].map((size) => {
  const workflow = generateLargeWorkflow(size);
  return [`Validate ${size} steps`, measure(() => validateWorkflow(workflow))] as const;
});
const simulated = generateLargeWorkflow(100);
const simulationRow = [
  'Simulate a 100-step run',
  measure(() => simulateWorkflow(simulated, largeWorkflowEvent, 0)),
] as const;

const format = (ms: number) => `${ms.toFixed(2)} ms`;
const rows = [...validationRows, simulationRow].map(
  ([label, { median, slowest }]) => `| ${label} | ${format(median)} | ${format(slowest)} |`,
);
process.stdout.write(
  [`| Measurement | Median of ${RUNS} | Slowest |`, '| --- | --- | --- |', ...rows, ''].join('\n'),
);
