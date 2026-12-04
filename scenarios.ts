// SCENARIOS

import { makeNode } from "./fixtures";
import type { DependencyState } from "../lib/System3Engine";

export function scenarioSimpleFlow() {
  const nodes = [
    makeNode("A", 10),
    makeNode("B", 0)
  ];

  const deps: DependencyState[] = [
    { from: "A", to: "B", flow: 0, slowing: false, slowingReasons: [], blocked: false, blockedReasons: [] }
  ];

  return { nodes, deps };
}

export function scenarioPressure() {
  const nodes = [
    makeNode("A", 10),
    makeNode("B", 0)
  ];

  const deps: DependencyState[] = [
    { from: "A", to: "B", flow: 0, slowing: false, slowingReasons: [], blocked: false, blockedReasons: [] }
  ];

  return { nodes, deps };
}

export function scenarioBlockage() {
  const nodes = [
    makeNode("A", 10),
    makeNode("B", 0),
    makeNode("C", 0)
  ];

  const deps: DependencyState[] = [
    { from: "A", to: "B", flow: 0, slowing: false, slowingReasons: [], blocked: false, blockedReasons: [] },
    { from: "B", to: "C", flow: 0, slowing: false, slowingReasons: [], blocked: false, blockedReasons: [] }
  ];

  return { nodes, deps };
}
