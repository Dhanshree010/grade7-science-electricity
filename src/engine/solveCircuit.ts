export type ComponentKind =
  | 'cell'
  | 'bulb'
  | 'led'
  | 'switch'
  | 'material'
  | 'wire';

export interface CircuitNode {
  id: string;
  kind: ComponentKind;
  label?: string;
  /** Cell voltage (default 1.5V) */
  voltage?: number;
  /** Switch closed state */
  closed?: boolean;
  /** Filament bulb broken state */
  fused?: boolean;
  /** Material conductivity state */
  conductive?: boolean;
  /** Unstripped wire insulation state */
  insulated?: boolean;
  /** Visual position on canvas (optional for solver) */
  x?: number;
  y?: number;
  /** Rotation in degrees (0, 90, 180, 270) */
  rotation?: number;
  /** Optional LED color */
  color?: 'green' | 'amber' | 'red';
  /** Optional material identifier */
  materialId?: string;
}

export interface PinRef {
  nodeId: string;
  pinId: string;
}

export interface CircuitEdge {
  id: string;
  from: PinRef;
  to: PinRef;
  /** True if wire ends still have plastic insulation jacket */
  insulatedEnds?: boolean;
  /** Optional loose clip fault */
  loose?: boolean;
}

export type CircuitStatus =
  | 'CLOSED_LOOP'
  | 'OPEN_CIRCUIT'
  | 'REVERSED_LED'
  | 'SHORT_CIRCUIT'
  | 'NO_SOURCE'
  | 'POLARITY_CONFLICT';

export interface CircuitResult {
  status: CircuitStatus;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  litBulbIds: string[];
  litLedIds: string[];
  totalVoltage: number;
  /** Diagnostic flags for UI hints and Circuit Doctor */
  openSwitchIds: string[];
  fusedBulbIds: string[];
  insulatedEdgeIds: string[];
  looseEdgeIds: string[];
  reversedLedIds: string[];
  insulatorNodeIds: string[];
  polarityConflict: boolean;
  messageKey: string;
}

function pinKey(ref: PinRef): string {
  return `${ref.nodeId}:${ref.pinId}`;
}

export function getPinsForKind(kind: ComponentKind): [string, string] {
  switch (kind) {
    case 'cell':
      return ['pos', 'neg'];
    case 'led':
      return ['anode', 'cathode'];
    default:
      return ['a', 'b'];
  }
}

interface InternalLink {
  toPin: string;
  edgeId?: string;
  nodeId?: string;
  /** If true, traversal is only allowed forward (anode -> cathode) */
  isDiode?: boolean;
  isForward?: boolean;
  isCell?: boolean;
  voltageDelta?: number;
  isLoad?: boolean;
}

/**
 * Graph-based BFS/DFS solver for Grade 7 NCERT simple & series DC circuits.
 * Traces current from Battery (+) terminal back to Battery (-) terminal,
 * enforcing LED one-way polarity, switch states, fused filaments, unstripped
 * insulation, material conductivity, series cell stacking, and short circuits.
 */
export function solveCircuit(
  nodes: CircuitNode[],
  edges: CircuitEdge[]
): CircuitResult {
  const nodeMap = new Map<string, CircuitNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const cells = nodes.filter((n) => n.kind === 'cell');
  const openSwitchIds: string[] = [];
  const fusedBulbIds: string[] = [];
  const insulatedEdgeIds: string[] = [];
  const looseEdgeIds: string[] = [];
  const insulatorNodeIds: string[] = [];

  for (const n of nodes) {
    if (n.kind === 'switch' && !n.closed) openSwitchIds.push(n.id);
    if (n.kind === 'bulb' && n.fused) fusedBulbIds.push(n.id);
    if (n.kind === 'material' && !n.conductive) insulatorNodeIds.push(n.id);
    if (n.kind === 'wire' && n.insulated) insulatorNodeIds.push(n.id);
  }
  for (const e of edges) {
    if (e.insulatedEnds) insulatedEdgeIds.push(e.id);
    if (e.loose) looseEdgeIds.push(e.id);
  }

  if (cells.length === 0) {
    return {
      status: 'NO_SOURCE',
      activeNodeIds: [],
      activeEdgeIds: [],
      litBulbIds: [],
      litLedIds: [],
      totalVoltage: 0,
      openSwitchIds,
      fusedBulbIds,
      insulatedEdgeIds,
      looseEdgeIds,
      reversedLedIds: [],
      insulatorNodeIds,
      polarityConflict: false,
      messageKey: 'solver.noSource',
    };
  }

  const buildAdj = (allowReverseLed: boolean): Map<string, InternalLink[]> => {
    const adj = new Map<string, InternalLink[]>();
    const addLink = (from: string, link: InternalLink) => {
      if (!adj.has(from)) adj.set(from, []);
      adj.get(from)!.push(link);
    };

    // External wire edges
    for (const e of edges) {
      if (e.insulatedEnds || e.loose) continue;
      if (!nodeMap.has(e.from.nodeId) || !nodeMap.has(e.to.nodeId)) continue;
      const a = pinKey(e.from);
      const b = pinKey(e.to);
      addLink(a, { toPin: b, edgeId: e.id });
      addLink(b, { toPin: a, edgeId: e.id });
    }

    // Internal component conduction paths
    for (const n of nodes) {
      if (n.kind === 'bulb') {
        if (n.fused) continue;
        const a = `${n.id}:a`;
        const b = `${n.id}:b`;
        addLink(a, { toPin: b, nodeId: n.id, isLoad: true });
        addLink(b, { toPin: a, nodeId: n.id, isLoad: true });
      } else if (n.kind === 'switch') {
        if (!n.closed) continue;
        const a = `${n.id}:a`;
        const b = `${n.id}:b`;
        addLink(a, { toPin: b, nodeId: n.id });
        addLink(b, { toPin: a, nodeId: n.id });
      } else if (n.kind === 'material') {
        if (!n.conductive) continue;
        const a = `${n.id}:a`;
        const b = `${n.id}:b`;
        addLink(a, { toPin: b, nodeId: n.id });
        addLink(b, { toPin: a, nodeId: n.id });
      } else if (n.kind === 'wire') {
        if (n.insulated) continue;
        const a = `${n.id}:a`;
        const b = `${n.id}:b`;
        addLink(a, { toPin: b, nodeId: n.id });
        addLink(b, { toPin: a, nodeId: n.id });
      } else if (n.kind === 'led') {
        const an = `${n.id}:anode`;
        const ca = `${n.id}:cathode`;
        addLink(an, { toPin: ca, nodeId: n.id, isDiode: true, isForward: true, isLoad: true });
        if (allowReverseLed) {
          addLink(ca, { toPin: an, nodeId: n.id, isDiode: true, isForward: false, isLoad: true });
        }
      }
    }

    return adj;
  };

  interface FoundPath {
    nodeIds: Set<string>;
    edgeIds: Set<string>;
    loadNodeIds: Set<string>;
    reversedLedIds: Set<string>;
    voltage: number;
    polarityConflict: boolean;
  }

  /**
   * Finds all simple loops starting from primaryCell:pos back to primaryCell:neg.
   * Extra cells in the path can be traversed neg -> pos (aiding) or pos -> neg (opposing/conflict).
   */
  const findLoops = (allowReverseLed: boolean): FoundPath[] => {
    const adj = buildAdj(allowReverseLed);
    const primaryCell = cells[0];
    const startPin = `${primaryCell.id}:pos`;
    const targetPin = `${primaryCell.id}:neg`;
    const baseV = primaryCell.voltage ?? 1.5;

    // Add internal links for OTHER cells to support series stacks
    const addCellLink = (from: string, link: InternalLink) => {
      if (!adj.has(from)) adj.set(from, []);
      adj.get(from)!.push(link);
    };
    for (const c of cells) {
      if (c.id === primaryCell.id) continue;
      const v = c.voltage ?? 1.5;
      // Traversing neg -> pos adds voltage (series aiding: + to - connection)
      addCellLink(`${c.id}:neg`, {
        toPin: `${c.id}:pos`,
        nodeId: c.id,
        isCell: true,
        voltageDelta: v,
      });
      // Traversing pos -> neg means cells fight each other (+ to + / - to -)
      addCellLink(`${c.id}:pos`, {
        toPin: `${c.id}:neg`,
        nodeId: c.id,
        isCell: true,
        voltageDelta: -v,
      });
    }

    const found: FoundPath[] = [];
    const visitedPins = new Set<string>([startPin]);
    const nodeStack: string[] = [primaryCell.id];
    const edgeStack: string[] = [];
    const loadStack: string[] = [];
    const revLedStack: string[] = [];
    let maxVisits = 0;

    const dfs = (current: string, voltage: number, hasConflict: boolean) => {
      if (maxVisits++ > 2000) return;
      if (current === targetPin) {
        found.push({
          nodeIds: new Set(nodeStack),
          edgeIds: new Set(edgeStack),
          loadNodeIds: new Set(loadStack),
          reversedLedIds: new Set(revLedStack),
          voltage,
          polarityConflict: hasConflict,
        });
        return;
      }

      const links = adj.get(current);
      if (!links) return;
      for (const link of links) {
        if (visitedPins.has(link.toPin)) continue;
        visitedPins.add(link.toPin);
        if (link.nodeId) nodeStack.push(link.nodeId);
        if (link.edgeId) edgeStack.push(link.edgeId);
        if (link.isLoad && link.nodeId) loadStack.push(link.nodeId);
        if (link.isDiode && link.isForward === false && link.nodeId) revLedStack.push(link.nodeId);

        const nextV = link.isCell ? voltage + (link.voltageDelta ?? 0) : voltage;
        const nextConflict = hasConflict || (Boolean(link.isCell) && (link.voltageDelta ?? 0) < 0);
        dfs(link.toPin, nextV, nextConflict);

        if (link.isDiode && link.isForward === false && link.nodeId) revLedStack.pop();
        if (link.isLoad && link.nodeId) loadStack.pop();
        if (link.edgeId) edgeStack.pop();
        if (link.nodeId) nodeStack.pop();
        visitedPins.delete(link.toPin);
      }
    };

    dfs(startPin, baseV, false);
    return found;
  };

  // Detect direct polarity conflict (+ directly wired to + or - to - between cells)
  const detectDirectPolarityConflict = (): boolean => {
    if (cells.length < 2) return false;
    const adj = buildAdj(false);
    const sameTerminalReachable = (start: string, targets: Set<string>): boolean => {
      const seen = new Set<string>([start]);
      const queue = [start];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        if (targets.has(cur)) return true;
        for (const l of adj.get(cur) ?? []) {
          if (l.isLoad || l.isDiode || l.isCell) continue;
          if (!seen.has(l.toPin)) {
            seen.add(l.toPin);
            queue.push(l.toPin);
          }
        }
      }
      return false;
    };
    const posPins = new Set(cells.map((c) => `${c.id}:pos`));
    const negPins = new Set(cells.map((c) => `${c.id}:neg`));
    for (const c of cells) {
      const otherPos = new Set([...posPins].filter((p) => p !== `${c.id}:pos`));
      const otherNeg = new Set([...negPins].filter((p) => p !== `${c.id}:neg`));
      if (sameTerminalReachable(`${c.id}:pos`, otherPos) || sameTerminalReachable(`${c.id}:neg`, otherNeg)) {
        // Only treat as series conflict if they are chained directly without forming a parallel loop
        const otherNegDirect = sameTerminalReachable(`${c.id}:pos`, otherNeg);
        if (!otherNegDirect) return true;
      }
    }
    return false;
  };

  const validPaths = findLoops(false);

  // Check for opposing cell loop first
  if (validPaths.length > 0) {
    const conflictOnly = validPaths.every((p) => p.polarityConflict || p.voltage <= 0);
    if (conflictOnly) {
      return {
        status: 'POLARITY_CONFLICT',
        activeNodeIds: [],
        activeEdgeIds: [],
        litBulbIds: [],
        litLedIds: [],
        totalVoltage: 0,
        openSwitchIds,
        fusedBulbIds,
        insulatedEdgeIds,
        looseEdgeIds,
        reversedLedIds: [],
        insulatorNodeIds,
        polarityConflict: true,
        messageKey: 'solver.polarityConflict',
      };
    }

    const goodPaths = validPaths.filter((p) => !p.polarityConflict && p.voltage > 0);
    const shortPaths = goodPaths.filter((p) => p.loadNodeIds.size === 0);
    const loadedPaths = goodPaths.filter((p) => p.loadNodeIds.size > 0);

    if (shortPaths.length > 0 && loadedPaths.length === 0) {
      const activeNodes = new Set<string>();
      const activeEdges = new Set<string>();
      shortPaths.forEach((p) => {
        p.nodeIds.forEach((id) => activeNodes.add(id));
        p.edgeIds.forEach((id) => activeEdges.add(id));
      });
      return {
        status: 'SHORT_CIRCUIT',
        activeNodeIds: [...activeNodes],
        activeEdgeIds: [...activeEdges],
        litBulbIds: [],
        litLedIds: [],
        totalVoltage: Math.max(...shortPaths.map((p) => p.voltage)),
        openSwitchIds,
        fusedBulbIds,
        insulatedEdgeIds,
        looseEdgeIds,
        reversedLedIds: [],
        insulatorNodeIds,
        polarityConflict: false,
        messageKey: 'solver.shortCircuit',
      };
    }

    // Active loaded paths!
    const activeNodes = new Set<string>();
    const activeEdges = new Set<string>();
    const litBulbs = new Set<string>();
    const litLeds = new Set<string>();
    let maxV = 0;

    for (const p of loadedPaths) {
      p.nodeIds.forEach((id) => activeNodes.add(id));
      p.edgeIds.forEach((id) => activeEdges.add(id));
      p.loadNodeIds.forEach((id) => {
        const node = nodeMap.get(id);
        if (node?.kind === 'bulb' && !node.fused) litBulbs.add(id);
        if (node?.kind === 'led') litLeds.add(id);
      });
      if (p.voltage > maxV) maxV = p.voltage;
    }

    return {
      status: 'CLOSED_LOOP',
      activeNodeIds: [...activeNodes],
      activeEdgeIds: [...activeEdges],
      litBulbIds: [...litBulbs],
      litLedIds: [...litLeds],
      totalVoltage: maxV,
      openSwitchIds,
      fusedBulbIds,
      insulatedEdgeIds,
      looseEdgeIds,
      reversedLedIds: [],
      insulatorNodeIds,
      polarityConflict: false,
      messageKey: 'solver.closedLoop',
    };
  }

  // No valid forward loop found: check if a reversed LED is blocking it
  const bidirectionalPaths = findLoops(true);
  const revLedPaths = bidirectionalPaths.filter(
    (p) => p.reversedLedIds.size > 0 && !p.polarityConflict
  );
  if (revLedPaths.length > 0) {
    const revIds = new Set<string>();
    revLedPaths.forEach((p) => p.reversedLedIds.forEach((id) => revIds.add(id)));
    return {
      status: 'REVERSED_LED',
      activeNodeIds: [],
      activeEdgeIds: [],
      litBulbIds: [],
      litLedIds: [],
      totalVoltage: 0,
      openSwitchIds,
      fusedBulbIds,
      insulatedEdgeIds,
      looseEdgeIds,
      reversedLedIds: [...revIds],
      insulatorNodeIds,
      polarityConflict: false,
      messageKey: 'solver.reversedLed',
    };
  }

  if (detectDirectPolarityConflict()) {
    return {
      status: 'POLARITY_CONFLICT',
      activeNodeIds: [],
      activeEdgeIds: [],
      litBulbIds: [],
      litLedIds: [],
      totalVoltage: 0,
      openSwitchIds,
      fusedBulbIds,
      insulatedEdgeIds,
      looseEdgeIds,
      reversedLedIds: [],
      insulatorNodeIds,
      polarityConflict: true,
      messageKey: 'solver.polarityConflict',
    };
  }

  return {
    status: 'OPEN_CIRCUIT',
    activeNodeIds: [],
    activeEdgeIds: [],
    litBulbIds: [],
    litLedIds: [],
    totalVoltage: 0,
    openSwitchIds,
    fusedBulbIds,
    insulatedEdgeIds,
    looseEdgeIds,
    reversedLedIds: [],
    insulatorNodeIds,
    polarityConflict: false,
    messageKey: 'solver.openCircuit',
  };
}
