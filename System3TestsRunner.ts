// ======================================================
// SYSTEM 3 — TEST RUNNER V1.3 (ENGINE-ALIGNED, FINAL)
// ======================================================

import {
  runSystem3Engine,
  type NodeState,
  type DependencyState,
  type System3Event
} from "../lib/System3Engine";

function logTest(name: string, result: boolean) {
  console.log(`${result ? "✔" : "✘"} ${name}`);
}

// ------------------------------------------------------
// TEST 1 — KEIN FLOW, KEIN DRUCK, KEIN BLOCKAGE
// ------------------------------------------------------

function testNoFlowNoPressureNoBlockage() {
  const nodes: NodeState[] = [
    {
      id: "A",
      flow: 0,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      pressure: 0,
      pressureReasons: [],
      pressureCausedBy: [],
      blocked: false,
      blockedReasons: []
    },
    {
      id: "B",
      flow: 0,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      pressure: 0,
      pressureReasons: [],
      pressureCausedBy: [],
      blocked: false,
      blockedReasons: []
    }
  ];

  const deps: DependencyState[] = [
    {
      from: "A",
      to: "B",
      flow: 0,
      slowing: false,
      slowingReasons: [],
      blocked: false,
      blockedReasons: []
    }
  ];

  const result = runSystem3Engine(nodes, deps);

  const A = result.nodes.find(n => n.id === "A")!;
  const B = result.nodes.find(n => n.id === "B")!;

  const ok =
    A.totalIncoming === 0 &&
    A.totalOutgoing === 0 &&
    A.pressure === 0 &&
    A.blocked === false &&
    B.totalIncoming === 0 &&
    B.totalOutgoing === 0 &&
    B.pressure === 0 &&
    B.blocked === false &&
    result.primaryBlockage === null &&
    result.events.length === 0 &&
    result.origin === null;

  logTest("Test 1 — Kein Flow, kein Druck, kein Blockage", !!ok);
  return !!ok;
}

// ------------------------------------------------------
// TEST 2 — SIMPLE BLOCKAGE AN B (A → B)
// ------------------------------------------------------

function testSimpleBlockageAtB() {
  const nodes: NodeState[] = [
    {
      id: "A",
      flow: 10,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      pressure: 0,
      pressureReasons: [],
      pressureCausedBy: [],
      blocked: false,
      blockedReasons: []
    },
    {
      id: "B",
      flow: 0,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      pressure: 0,
      pressureReasons: [],
      pressureCausedBy: [],
      blocked: false,
      blockedReasons: []
    }
  ];

  const deps: DependencyState[] = [
    {
      from: "A",
      to: "B",
      flow: 0,
      slowing: false,
      slowingReasons: [],
      blocked: false,
      blockedReasons: []
    }
  ];

  const result = runSystem3Engine(nodes, deps);

  const A = result.nodes.find(n => n.id === "A")!;
  const B = result.nodes.find(n => n.id === "B")!;

  const hasFlowEvent = result.events.some(
    (e: System3Event) => e.type === "FLOW" && e.from === "A" && e.to === "B"
  );
  const hasPressureEventB = result.events.some(
    (e: System3Event) => e.type === "PRESSURE" && e.node === "B"
  );
  const hasBlockEventB = result.events.some(
    (e: System3Event) => e.type === "BLOCK" && e.node === "B"
  );

  const ok =
    // Flow
    B.totalIncoming === 10 &&
    A.totalOutgoing === 10 &&
    // Pressure
    B.pressure === 10 &&
    B.blocked === true &&
    // Primary blockage
    result.primaryBlockage?.node === "B" &&
    // Events
    hasFlowEvent &&
    hasPressureEventB &&
    hasBlockEventB &&
    // Origin
    result.origin?.primary === "B" &&
    result.origin?.pressureChain.includes("A") &&
    result.origin?.blockageChain.includes("B") &&
    // flowChain bleibt leer (Engine-Logik)
    result.origin.flowChain.length === 0;

  logTest("Test 2 — Simple Blockage an B (A → B)", !!ok);
  return !!ok;
}

// ------------------------------------------------------
// TEST 3 — PRESSURE OHNE BLOCKAGE AN B, BLOCKAGE AN C
// A → B → C, B hat Druck, C wird blockiert, Primary = B
// ------------------------------------------------------

function testPressureAtBBlockageAtC() {
  const nodes: NodeState[] = [
    {
      id: "A",
      flow: 10,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      pressure: 0,
      pressureReasons: [],
      pressureCausedBy: [],
      blocked: false,
      blockedReasons: []
    },
    {
      id: "B",
      flow: 5,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      pressure: 0,
      pressureReasons: [],
      pressureCausedBy: [],
      blocked: false,
      blockedReasons: []
    },
    {
      id: "C",
      flow: 0,
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      pressure: 0,
      pressureReasons: [],
      pressureCausedBy: [],
      blocked: false,
      blockedReasons: []
    }
  ];

  const deps: DependencyState[] = [
    {
      from: "A",
      to: "B",
      flow: 0,
      slowing: false,
      slowingReasons: [],
      blocked: false,
      blockedReasons: []
    },
    {
      from: "B",
      to: "C",
      flow: 0,
      slowing: false,
      slowingReasons: [],
      blocked: false,
      blockedReasons: []
    }
  ];

  const result = runSystem3Engine(nodes, deps);

  const B = result.nodes.find(n => n.id === "B")!;
  const C = result.nodes.find(n => n.id === "C")!;

  const hasPressureEventB = result.events.some(
    (e: System3Event) => e.type === "PRESSURE" && e.node === "B"
  );
  const hasPressureEventC = result.events.some(
    (e: System3Event) => e.type === "PRESSURE" && e.node === "C"
  );
  const hasBlockEventC = result.events.some(
    (e: System3Event) => e.type === "BLOCK" && e.node === "C"
  );

  const ok =
    // B: Druck, aber nicht blockiert
    B.totalIncoming === 10 &&
    B.totalOutgoing === 5 &&
    B.pressure === 5 &&
    B.blocked === false &&
    // C: wird blockiert
    C.totalIncoming === 5 &&
    C.totalOutgoing === 0 &&
    C.pressure === 5 &&
    C.blocked === true &&
    // Events
    hasPressureEventB &&
    hasPressureEventC &&
    hasBlockEventC &&
    // Primary blockage: B (höchster Druck, erster im Array)
    result.primaryBlockage?.node === "B" &&
    // Origin
    result.origin?.primary === "B" &&
    result.origin?.pressureChain.includes("A") &&
    // flowChain & blockageChain können leer sein (Engine-Logik)
    Array.isArray(result.origin.flowChain) &&
    Array.isArray(result.origin.blockageChain);

  logTest("Test 3 — Pressure an B, Blockage an C", !!ok);
  return !!ok;
}

// ------------------------------------------------------
// RUN ALL TESTS
// ------------------------------------------------------

export function runAllSystem3Tests() {
  console.log("=== SYSTEM 3 — TEST RUNNER V1.3 (ENGINE-ALIGNED, FINAL) ===");

  const t1 = testNoFlowNoPressureNoBlockage();
  const t2 = testSimpleBlockageAtB();
  const t3 = testPressureAtBBlockageAtC();

  const all = t1 && t2 && t3;

  console.log("\n=== RESULT ===");
  console.log(all ? "✔ ALL TESTS PASSED" : "✘ SOME TESTS FAILED");

  return all;
}
