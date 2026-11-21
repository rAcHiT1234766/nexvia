// The data a run builds up as it goes, read by templates such as {{trigger.order.id}}.
export interface RunContext {
  // The mock event that started the run.
  trigger: unknown;
  // Each finished step's output, by node id.
  steps: Record<string, unknown>;
}

export interface SimulateInput<TConfig> {
  config: TConfig;
  context: RunContext;
  // The virtual clock, in milliseconds since 1970.
  nowMs: number;
}

export interface SimulateResult {
  output?: unknown;
  // What the step would send, with templates filled in, such as an HTTP request's final URL.
  resolvedParams?: unknown;
  // The output handle the run leaves by, for nodes with branches.
  branch?: string;
  // Why that branch was taken.
  explanation?: string;
  // How far the virtual clock moves on before the next step.
  delayMs?: number;
  // Set when the step fails, which ends the run.
  error?: string;
  logs: string[];
}

export interface SimulationStep extends Omit<SimulateResult, 'delayMs'> {
  index: number;
  nodeId: string;
  status: 'completed' | 'failed';
  // Virtual time since the run started.
  startedAtMs: number;
  // The context as it was before the node ran.
  input: RunContext;
  // The edge the run left by, missing on the last step.
  traversedEdgeId?: string;
}

export type SimulationStatus = 'completed' | 'failed' | 'step_limit_reached';

export interface SimulationRun {
  status: SimulationStatus;
  steps: SimulationStep[];
  // Nodes the run never reached, such as the branch that wasn't taken.
  skippedNodeIds: string[];
  finalContext: RunContext;
  totalSimulatedMs: number;
}
