import { type NodeState, type DependencyState } from "@/lib/System3Engine";

export function buildSystem3FromPayload(payload: any): {
  nodes: NodeState[];
  dependencies: DependencyState[];
} {
  // 1) Tief in verschachtelte Strukturen schauen
  const root =
    payload?.record ||
    payload?.data ||
    payload?.graph ||
    payload?.system ||
    payload;

  // 2) Tasks / Nodes erkennen -> SICHER
  const rawTasks =
    root?.tasks ||
    root?.items ||
    root?.nodes ||
    root?.elements?.filter((e: any) => e?.type === "node") ||
    [];

  // Array-Garantie und Filterung gegen null/undefined Elemente
  const tasks = Array.isArray(rawTasks) ? rawTasks.filter(Boolean) : [];

  // 3) Links / Dependencies erkennen -> SICHER
  const rawLinks =
    root?.links ||
    root?.edges ||
    root?.dependencies ||
    root?.elements?.filter((e: any) => e?.type === "edge") ||
    [];

  const links = Array.isArray(rawLinks) ? rawLinks.filter(Boolean) : [];

  // 4) Node-Objekte erzeugen -> ABSOLUT DRUCKSICHER
  const nodes: NodeState[] = tasks.map((t: any, index: number) => {
    const rawId = t?.id ?? t?.name ?? t?.key;
    // Falls keine ID existiert, erzeugen wir eine eindeutige Fallback-ID basierend auf dem Index
    const nodeId = rawId !== undefined && rawId !== null ? String(rawId) : `auto_node_${index}`;
    const isBlocked = t?.status === "blocked" || t?.blocked === true;

    return {
      id: nodeId,
      flow: Number(t?.load ?? t?.value ?? 0), // Sicherstellen, dass es immer eine Zahl ist
      incomingFlow: {},
      outgoingFlow: {},
      totalIncoming: 0,
      totalOutgoing: 0,
      pressure: 0,
      pressureReasons: [],
      pressureCausedBy: [],
      blocked: isBlocked,
      blockedReasons: isBlocked ? ["external_blocked"] : [],
    };
  });

  // 5) Dependency-Objekte erzeugen -> ABSOLUT DRUCKSICHER
  const dependencies: DependencyState[] = links.map((l: any, index: number) => {
    const fromId = l?.from ?? l?.source;
    const toId = l?.to ?? l?.target;

    return {
      from: fromId !== undefined && fromId !== null ? String(fromId) : `unknown_from_${index}`,
      to: toId !== undefined && toId !== null ? String(toId) : `unknown_to_${index}`,
      flow: 0,
      slowing: false,
      slowingReasons: [],
      blocked: false,
      blockedReasons: [],
    };
  });

  return { nodes, dependencies };
}
