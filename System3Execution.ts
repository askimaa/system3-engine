// ======================================================
// SYSTEM 3 — V1.4 EXECUTION LAYER (REPLAY-READY, IMMUTABLE)
// ======================================================

import {
  runSystem3Engine,
  type NodeState,
  type DependencyState
} from "./System3Engine";

// ---------- Types ----------

export type System3Snapshot = {
  tick: number;
  nodes: NodeState[];
  dependencies: DependencyState[];
  primaryBlockage: ReturnType<typeof runSystem3Engine>["primaryBlockage"];
  events: ReturnType<typeof runSystem3Engine>["events"];
  origin: ReturnType<typeof runSystem3Engine>["origin"];
};

export type System3ExecutionState = {
  initialNodes: NodeState[];
  initialDependencies: DependencyState[];
  snapshots: System3Snapshot[];
};

// ---------- Helpers (immutable copies) ----------

function cloneNodes(nodes: NodeState[]): NodeState[] {
  return nodes.map(n => ({
    ...n,
    incomingFlow: { ...n.incomingFlow },
    outgoingFlow: { ...n.outgoingFlow },
    pressureReasons: [...n.pressureReasons],
    pressureCausedBy: [...n.pressureCausedBy],
    blockedReasons: [...n.blockedReasons]
  }));
}

function cloneDeps(deps: DependencyState[]): DependencyState[] {
  return deps.map(d => ({
    ...d,
    slowingReasons: [...d.slowingReasons],
    blockedReasons: [...d.blockedReasons]
  }));
}

// ---------- API ----------

// Neues Execution-Objekt anlegen
export function createExecution(
  nodes: NodeState[],
  dependencies: DependencyState[]
): System3ExecutionState {
  return {
    initialNodes: cloneNodes(nodes),
    initialDependencies: cloneDeps(dependencies),
    snapshots: []
  };
}

// Einen Tick ausführen (immutable)
export function runTick(exec: System3ExecutionState): System3ExecutionState {
  const tick = exec.snapshots.length;

  const nodes = cloneNodes(
    tick === 0 ? exec.initialNodes : exec.snapshots[tick - 1].nodes
  );
  const deps = cloneDeps(
    tick === 0 ? exec.initialDependencies : exec.snapshots[tick - 1].dependencies
  );

  const result = runSystem3Engine(nodes, deps);

  const snapshot: System3Snapshot = {
    tick,
    nodes: cloneNodes(result.nodes),
    dependencies: cloneDeps(result.dependencies),
    primaryBlockage: result.primaryBlockage,
    events: result.events,
    origin: result.origin
  };

  return {
    ...exec,
    snapshots: [...exec.snapshots, snapshot]
  };
}

// Mehrere Ticks ausführen
export function runTicks(
  exec: System3ExecutionState,
  count: number
): System3ExecutionState {
  let current = exec;
  for (let i = 0; i < count; i++) {
    current = runTick(current);
  }
  return current;
}

// Replay: Snapshot für Tick N holen
export function getSnapshot(
  exec: System3ExecutionState,
  tick: number
): System3Snapshot | null {
  return exec.snapshots[tick] ?? null;
}