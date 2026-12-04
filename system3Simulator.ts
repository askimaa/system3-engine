import type { NodeState, DependencyState } from "@/lib/System3Engine";

export function generateSimulatedSystem(tick: number): {
  nodes: NodeState[];
  dependencies: DependencyState[];
} {
  const base = Math.sin(tick / 3) * 5 + 10; // leichte Welle

  const nodes: NodeState[] = [
    {
      id: "A",
      flow: base + Math.random() * 3,
      blocked: false,
      pressure: 0,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      blockedReasons: [],
      pressureReasons: [],
      pressureCausedBy: []
    },
    {
      id: "B",
      flow: base - 2 + Math.random() * 4,
      blocked: Math.random() < 0.1,
      pressure: Math.max(0, Math.random() * 4),
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      blockedReasons: [],
      pressureReasons: [],
      pressureCausedBy: []
    },
    {
      id: "C",
      flow: base / 2 + Math.random() * 2,
      blocked: false,
      pressure: Math.random() * 3,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      blockedReasons: [],
      pressureReasons: [],
      pressureCausedBy: []
    }
  ];

  const dependencies: DependencyState[] = [
    {
      from: "A",
      to: "B",
      flow: nodes[0].flow,
      blocked: nodes[1].blocked,
      slowing: false,
      blockedReasons: [],
      slowingReasons: []
    },
    {
      from: "B",
      to: "C",
      flow: nodes[1].flow,
      blocked: false,
      slowing: false,
      blockedReasons: [],
      slowingReasons: []
    }
  ];

  return { nodes, dependencies };
}
