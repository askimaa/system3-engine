# System3

A deterministic TypeScript engine for exploring operational system behaviour through flow, dependencies, pressure and blockage.

System3 was originally developed by Askim Stucki as the computational foundation of QELLVIS. This repository preserves the original kernel and its accompanying tests as a historical, experimental implementation. It is not an actively maintained product.

## Architecture

| Component | Role |
| --- | --- |
| `lib/System3Engine.ts` | Engine v1.3: flow propagation, pressure, blockage, traces, events and origin analysis. |
| `lib/System3Execution.ts` | Execution layer v1.4: successive ticks and in-memory snapshots. |
| `lib/system3Adapter.ts` | Converts external payload structures into nodes and dependencies. |
| `lib/system3Simulator.ts` | Generates sample system states using a wave function and random values. |
| `lib/System3TestsRunner.ts` | Original three engine tests. |
| `lib/index.ts` | Original exports. |
| `tests/` | Original test entry point, assertions, fixtures and scenarios. |

The engine operates on directed dependencies between nodes. Each execution step resets flow counters, propagates flow, calculates outgoing totals, accumulates pressure, detects blockages and identifies the highest-pressure node. Traces and events expose intermediate states. The execution layer retains snapshots for subsequent inspection.

## Usage

The kernel has no runtime package dependencies or database requirements. The original application used Next.js, Supabase and other platform services; those integration layers are not included. The adapter and simulator retain the original type-only `@/lib/System3Engine` imports. The engine mutates its input objects; the execution layer clones node and dependency states before running each tick.

The original source files and tests are unchanged. Two minimal build files have been added solely to make compilation and test execution reproducible.

With Node.js 22 and npm installed:

```sh
npm install
npm test
```

The original runner prints the results of three tests. It does not set a nonzero exit code on assertion failure; inspect the printed result. The published source was compiled with TypeScript 5.8.3 and all three original tests passed under Node.js 22.16.0. This is not comprehensive validation.

## Scope and limitations

- The engine is deterministic for identical input states; the sample simulator uses randomness.
- Positive incoming/outgoing imbalance accumulates pressure; pressure decay and automatic blockage recovery are not implemented.
- Outgoing edges can each receive the source node's full flow, so flow conservation is not guaranteed.
- Nodes with incoming flow and no outgoing flow are marked blocked, including terminal nodes.
- Origin analysis is a limited, order-dependent event inspection, not a complete causal graph traversal. The primary blockage label refers to the highest-pressure node, which need not be blocked.
- The adapter is permissive and does not comprehensively validate numeric values or graph integrity.
- Snapshots are held in memory; persistence and live external integration belong to the surrounding application and are not provided here.

System3 is an experimental model, not a validated production simulation or decision-making system. No support, maintenance or future development is promised.

## Author and license

Originally developed by Askim Stucki.

Released under the MIT License. See `LICENSE`. Independent use, modification and redistribution, including commercial use, are permitted subject to the license terms.
