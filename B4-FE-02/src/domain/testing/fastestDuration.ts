// Other test files share the CPU, so the fastest run is the best measure of the work itself.
export function fastestDuration(run: () => void, times: number): number {
  const durations = Array.from({ length: times }, () => {
    const started = performance.now();
    run();
    return performance.now() - started;
  });
  return Math.min(...durations);
}
