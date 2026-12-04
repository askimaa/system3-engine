// FIXTURE: Node Factory

import type { NodeState } from "../lib/System3Engine";

export function makeNode(id: string, flow = 0): NodeState {
  return {
    id,
    flow,
    incomingFlow: {},
    outgoingFlow: {},
    totalIncoming: 0,
    totalOutgoing: 0,
    pressure: 0,
    pressureReasons: [],
    pressureCausedBy: [],
    blocked: false,
    blockedReasons: []
  };
}
