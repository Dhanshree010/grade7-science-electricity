import { describe, expect, it } from 'vitest';
import { solveCircuit, type CircuitEdge, type CircuitNode } from './solveCircuit';

describe('solveCircuit graph solver', () => {
  it('returns NO_SOURCE when there is no cell', () => {
    const nodes: CircuitNode[] = [{ id: 'b1', kind: 'bulb' }];
    const res = solveCircuit(nodes, []);
    expect(res.status).toBe('NO_SOURCE');
  });

  it('lights an incandescent bulb in a closed loop', () => {
    const nodes: CircuitNode[] = [
      { id: 'c1', kind: 'cell', voltage: 1.5 },
      { id: 'b1', kind: 'bulb' },
    ];
    const edges: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'b1', pinId: 'a' } },
      { id: 'e2', from: { nodeId: 'b1', pinId: 'b' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    const res = solveCircuit(nodes, edges);
    expect(res.status).toBe('CLOSED_LOOP');
    expect(res.litBulbIds).toEqual(['b1']);
    expect(res.totalVoltage).toBe(1.5);
  });

  it('lights an incandescent bulb regardless of orientation (polarity-independent)', () => {
    const nodes: CircuitNode[] = [
      { id: 'c1', kind: 'cell', voltage: 1.5 },
      { id: 'b1', kind: 'bulb' },
    ];
    const edges: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'b1', pinId: 'b' } },
      { id: 'e2', from: { nodeId: 'b1', pinId: 'a' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    const res = solveCircuit(nodes, edges);
    expect(res.status).toBe('CLOSED_LOOP');
    expect(res.litBulbIds).toEqual(['b1']);
  });

  it('lights a forward-biased LED and blocks a reversed LED', () => {
    const nodes: CircuitNode[] = [
      { id: 'c1', kind: 'cell', voltage: 3 },
      { id: 'l1', kind: 'led' },
    ];
    const forward: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'l1', pinId: 'anode' } },
      { id: 'e2', from: { nodeId: 'l1', pinId: 'cathode' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    expect(solveCircuit(nodes, forward).status).toBe('CLOSED_LOOP');
    expect(solveCircuit(nodes, forward).litLedIds).toEqual(['l1']);

    const reversed: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'l1', pinId: 'cathode' } },
      { id: 'e2', from: { nodeId: 'l1', pinId: 'anode' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    const revRes = solveCircuit(nodes, reversed);
    expect(revRes.status).toBe('REVERSED_LED');
    expect(revRes.reversedLedIds).toEqual(['l1']);
    expect(revRes.litLedIds).toEqual([]);
  });

  it('stops current when switch is open, bulb is fused, or wire is insulated', () => {
    const nodes: CircuitNode[] = [
      { id: 'c1', kind: 'cell' },
      { id: 's1', kind: 'switch', closed: false },
      { id: 'b1', kind: 'bulb' },
    ];
    const edges: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 's1', pinId: 'a' } },
      { id: 'e2', from: { nodeId: 's1', pinId: 'b' }, to: { nodeId: 'b1', pinId: 'a' } },
      { id: 'e3', from: { nodeId: 'b1', pinId: 'b' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    expect(solveCircuit(nodes, edges).status).toBe('OPEN_CIRCUIT');
    expect(solveCircuit(nodes, edges).openSwitchIds).toEqual(['s1']);

    nodes[1].closed = true;
    nodes[2].fused = true;
    expect(solveCircuit(nodes, edges).status).toBe('OPEN_CIRCUIT');
    expect(solveCircuit(nodes, edges).fusedBulbIds).toEqual(['b1']);

    nodes[2].fused = false;
    edges[0].insulatedEnds = true;
    expect(solveCircuit(nodes, edges).status).toBe('OPEN_CIRCUIT');
    expect(solveCircuit(nodes, edges).insulatedEdgeIds).toEqual(['e1']);
  });

  it('detects direct short circuit when + connects to - with no load', () => {
    const nodes: CircuitNode[] = [{ id: 'c1', kind: 'cell' }];
    const edges: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    expect(solveCircuit(nodes, edges).status).toBe('SHORT_CIRCUIT');
  });

  it('sums voltage for cells in series (+ to -) and flags + to + conflict', () => {
    const nodes: CircuitNode[] = [
      { id: 'c1', kind: 'cell', voltage: 1.5 },
      { id: 'c2', kind: 'cell', voltage: 1.5 },
      { id: 'b1', kind: 'bulb' },
    ];
    const goodSeries: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'c2', pinId: 'neg' } },
      { id: 'e2', from: { nodeId: 'c2', pinId: 'pos' }, to: { nodeId: 'b1', pinId: 'a' } },
      { id: 'e3', from: { nodeId: 'b1', pinId: 'b' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    const ok = solveCircuit(nodes, goodSeries);
    expect(ok.status).toBe('CLOSED_LOOP');
    expect(ok.totalVoltage).toBe(3);

    const badSeries: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'c2', pinId: 'pos' } },
      { id: 'e2', from: { nodeId: 'c2', pinId: 'neg' }, to: { nodeId: 'b1', pinId: 'a' } },
      { id: 'e3', from: { nodeId: 'b1', pinId: 'b' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    const bad = solveCircuit(nodes, badSeries);
    expect(bad.status).toBe('POLARITY_CONFLICT');
    expect(bad.polarityConflict).toBe(true);
  });

  it('differentiates conductors and insulators in conduction tester', () => {
    const nodes: CircuitNode[] = [
      { id: 'c1', kind: 'cell' },
      { id: 'm1', kind: 'material', conductive: true, label: 'Graphite' },
      { id: 'b1', kind: 'bulb' },
    ];
    const edges: CircuitEdge[] = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'm1', pinId: 'a' } },
      { id: 'e2', from: { nodeId: 'm1', pinId: 'b' }, to: { nodeId: 'b1', pinId: 'a' } },
      { id: 'e3', from: { nodeId: 'b1', pinId: 'b' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    expect(solveCircuit(nodes, edges).status).toBe('CLOSED_LOOP');

    nodes[1].conductive = false;
    nodes[1].label = 'Rubber Eraser';
    const res = solveCircuit(nodes, edges);
    expect(res.status).toBe('OPEN_CIRCUIT');
    expect(res.insulatorNodeIds).toEqual(['m1']);
  });
});
