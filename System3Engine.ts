// ======================================================
// SYSTEM 3 — ENGINE V1.3 (Stabilisiert, sauber, V1-final)
// ======================================================

// ------------------------------------------------------
// TYPES
// ------------------------------------------------------

export type NodeId = string;

export type NodeState = {
  id: NodeId;
  flow: number;

  incomingFlow: Record<NodeId, number>;
  outgoingFlow: Record<NodeId, number>;

  totalIncoming: number;
  totalOutgoing: number;

  pressure: number;
  pressureReasons: string[];
  pressureCausedBy: NodeId[];

  blocked: boolean;
  blockedReasons: string[];
};

export type DependencyState = {
  from: NodeId;
  to: NodeId;

  flow: number;

  slowing: boolean;
  slowingReasons: string[];

  blocked: boolean;
  blockedReasons: string[];
};

export type PrimaryBlockageDebug = {
  node: NodeId;
  reason: string;
  pressure: number;
  incomingFlow: Record<NodeId, number>;
  outgoingFlow: Record<NodeId, number>;
};

// ------------------------------------------------------
// TRACE TYPES
// ------------------------------------------------------

export type TraceEntry = {
  step: string;
  nodes: NodeState[];
  dependencies: DependencyState[];
};

// ------------------------------------------------------
// EVENT TYPES
// ------------------------------------------------------

export type System3Event =
  | { type: "FLOW"; from: NodeId; to: NodeId; value: number }
  | { type: "PRESSURE"; node: NodeId; value: number; causedBy: NodeId[] }
  | { type: "BLOCK"; node: NodeId; reasons: string[] };

export type System3EventLog = System3Event[];

// ------------------------------------------------------
// ORIGIN TYPES
// ------------------------------------------------------

export type OriginPath = {
  primary: NodeId;
  flowChain: NodeId[];
  pressureChain: NodeId[];
  blockageChain: NodeId[];
};

// ------------------------------------------------------
// CONFIG
// ------------------------------------------------------

const PRESSURE_THRESHOLD = 5;
const BLOCK_THRESHOLD = 10;
const FLOW_REDUCTION_FACTOR = 0.5;

// ------------------------------------------------------
// HELPERS
// ------------------------------------------------------

function sum(map: Record<string, number>): number {
  return Object.values(map).reduce((a, b) => a + b, 0);
}

function maxBy<T>(items: T[], fn: (x: T) => number): T | null {
  if (items.length === 0) return null;
  let max = items[0];
  let maxVal = fn(max);
  for (let i = 1; i < items.length; i++) {
    const v = fn(items[i]);
    if (v > maxVal) {
      maxVal = v;
      max = items[i];
    }
  }
  return max;
}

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

function buildNodeMap(nodes: NodeState[]): Map<NodeId, NodeState> {
  const map = new Map<NodeId, NodeState>();
  for (const n of nodes) map.set(n.id, n);
  return map;
}

// ------------------------------------------------------
// ENGINE CORE (rein, unverändert)
// ------------------------------------------------------

function resetFlows(nodes: NodeState[]) {
  for (const node of nodes) {
    node.incomingFlow = {};
    node.outgoingFlow = {};
    node.totalIncoming = 0;
    node.totalOutgoing = 0;
  }
}

function propagateFlow(
  fromNode: NodeState,
  toNode: NodeState,
  dep: DependencyState
) {
  dep.flow = 0;
  dep.slowing = false;
  dep.blocked = false;
  dep.slowingReasons = [];
  dep.blockedReasons = [];

  if (fromNode.flow <= 0) return;

  if (toNode.blocked) {
    dep.blocked = true;
    dep.blockedReasons.push("target_blocked");
    return;
  }

  if (toNode.pressure > PRESSURE_THRESHOLD) {
    dep.slowing = true;
    dep.slowingReasons.push("target_pressure > threshold");

    const reduced = fromNode.flow * FLOW_REDUCTION_FACTOR;
    dep.flow = reduced;
    toNode.incomingFlow[fromNode.id] =
      (toNode.incomingFlow[fromNode.id] || 0) + reduced;
    return;
  }

  dep.flow = fromNode.flow;
  toNode.incomingFlow[fromNode.id] =
    (toNode.incomingFlow[fromNode.id] || 0) + fromNode.flow;
}

function computeOutgoing(
  nodes: NodeState[],
  deps: DependencyState[],
  nodeMap: Map<NodeId, NodeState>
) {
  for (const node of nodes) {
    node.outgoingFlow = {};
  }

  for (const dep of deps) {
    if (dep.flow <= 0) continue;
    const from = nodeMap.get(dep.from);
    if (!from) continue;
    from.outgoingFlow[dep.to] =
      (from.outgoingFlow[dep.to] || 0) + dep.flow;
  }

  for (const node of nodes) {
    node.totalIncoming = sum(node.incomingFlow);
    node.totalOutgoing = sum(node.outgoingFlow);
  }
}

function computePressure(node: NodeState) {
  const diff = node.totalIncoming - node.totalOutgoing;
  if (diff > 0) {
    node.pressure += diff;
    node.pressureReasons.push("incoming > outgoing");
    node.pressureCausedBy.push(...Object.keys(node.incomingFlow));
  }
}

function detectBlockage(node: NodeState) {
  if (node.pressure > BLOCK_THRESHOLD) {
    node.blocked = true;
    node.blockedReasons.push("pressure > threshold");
  }

  if (node.totalIncoming > 0 && node.totalOutgoing === 0) {
    node.blocked = true;
    node.blockedReasons.push("incoming > 0 && outgoing = 0");
  }
}

function findPrimaryBlockage(nodes: NodeState[]): PrimaryBlockageDebug | null {
  const max = maxBy(nodes, n => n.pressure);
  if (!max || max.pressure <= 0) return null;

  return {
    node: max.id,
    reason: "highest_pressure",
    pressure: max.pressure,
    incomingFlow: { ...max.incomingFlow },
    outgoingFlow: { ...max.outgoingFlow }
  };
}

// ------------------------------------------------------
// ORIGIN LAYER (event-basiert, korrekt)
// ------------------------------------------------------

export function computeOrigin(events: System3EventLog, primary: NodeId): OriginPath {
  const flowChain: NodeId[] = [];
  const pressureChain: NodeId[] = [];
  const blockageChain: NodeId[] = [];

  for (const e of events) {
    if (e.type === "PRESSURE" && e.node === primary) {
      pressureChain.push(...e.causedBy);
    }
    if (e.type === "FLOW" && pressureChain.includes(e.to)) {
      flowChain.push(e.from);
    }
    if (e.type === "BLOCK" && e.node === primary) {
      blockageChain.push(primary);
    }
  }

  return {
    primary,
    flowChain,
    pressureChain,
    blockageChain
  };
}

// ------------------------------------------------------
// ENGINE RUNNER (Engine + Trace + Events + Origin)
// ------------------------------------------------------

export function runSystem3Engine(
  nodes: NodeState[],
  dependencies: DependencyState[]
) {
  const trace: TraceEntry[] = [];
  const events: System3EventLog = [];
  const nodeMap = buildNodeMap(nodes);

  const snap = (step: string) => {
    trace.push({
      step,
      nodes: cloneNodes(nodes),
      dependencies: cloneDeps(dependencies)
    });
  };

  // Reset
  resetFlows(nodes);
  snap("reset");

  // Flow
  snap("before_flow");
  for (const dep of dependencies) {
    const from = nodeMap.get(dep.from);
    const to = nodeMap.get(dep.to);
    if (!from || !to) continue;

    propagateFlow(from, to, dep);

    if (dep.flow > 0) {
      events.push({
        type: "FLOW",
        from: from.id,
        to: to.id,
        value: dep.flow
      });
    }
  }
  snap("after_flow");

  // Outgoing
  snap("before_outgoing");
  computeOutgoing(nodes, dependencies, nodeMap);
  snap("after_outgoing");

  // Pressure
  snap("before_pressure");
  for (const node of nodes) {
    const before = node.pressure;
    computePressure(node);
    const diff = node.pressure - before;

    if (diff > 0) {
      events.push({
        type: "PRESSURE",
        node: node.id,
        value: diff,
        causedBy: [...node.pressureCausedBy]
      });
    }
  }
  snap("after_pressure");

  // Blockage
  snap("before_blockage");
  for (const node of nodes) {
    const before = node.blocked;
    const beforeReasons = [...node.blockedReasons];

    detectBlockage(node);

    if (node.blocked && node.blockedReasons.length > beforeReasons.length) {
      events.push({
        type: "BLOCK",
        node: node.id,
        reasons: [...node.blockedReasons]
      });
    }
  }
  snap("after_blockage");

  // Primary Blockage
  const primaryBlockage = findPrimaryBlockage(nodes);
  snap("primary_blockage");

  // Origin Layer
  const origin = primaryBlockage
    ? computeOrigin(events, primaryBlockage.node)
    : null;

  return {
    nodes,
    dependencies,
    primaryBlockage,
    trace,
    events,
    origin
  };
}