import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, Plus, RotateCcw, Trash2, AlertTriangle, Zap } from 'lucide-react';
import {
  getPinsForKind,
  solveCircuit,
  type CircuitEdge,
  type CircuitNode,
  type ComponentKind,
  type PinRef,
} from '../engine/solveCircuit';
import { audioEngine } from '../engine/audioEngine';

interface SandboxProps {
  initialJson: string | null;
  onSaveJson: (json: string) => void;
  onBack?: () => void;
}

interface SandboxState {
  nodes: CircuitNode[];
  edges: CircuitEdge[];
}

const DEFAULT_SANDBOX: SandboxState = {
  nodes: [
    { id: 'c1', kind: 'cell', label: 'Cell 1.5V', voltage: 1.5, x: 140, y: 260 },
    { id: 's1', kind: 'switch', label: 'Switch', closed: true, x: 380, y: 120 },
    { id: 'b1', kind: 'bulb', label: 'Bulb', fused: false, x: 620, y: 260 },
  ],
  edges: [
    { id: 'w1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 's1', pinId: 'a' } },
    { id: 'w2', from: { nodeId: 's1', pinId: 'b' }, to: { nodeId: 'b1', pinId: 'a' } },
    { id: 'w3', from: { nodeId: 'b1', pinId: 'b' }, to: { nodeId: 'c1', pinId: 'neg' } },
  ],
};

function getPinCoords(node: CircuitNode, pinId: string): { x: number; y: number } {
  const x = node.x ?? 200;
  const y = node.y ?? 200;
  const [leftPin] = getPinsForKind(node.kind);
  const offset = 52;
  const isLeft = pinId === leftPin;
  return { x: isLeft ? x - offset : x + offset, y };
}

export const FreeLabSandbox: React.FC<SandboxProps> = ({ initialJson, onSaveJson, onBack }) => {
  const [state, setState] = useState<SandboxState>(() => {
    if (initialJson) {
      try {
        return JSON.parse(initialJson) as SandboxState;
      } catch {
        return DEFAULT_SANDBOX;
      }
    }
    return DEFAULT_SANDBOX;
  });

  const [pendingPin, setPendingPin] = useState<PinRef | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const commit = (next: SandboxState) => {
    setState(next);
    onSaveJson(JSON.stringify(next));
  };

  const result = useMemo(() => solveCircuit(state.nodes, state.edges), [state]);

  const addNode = (kind: ComponentKind, extra?: Partial<CircuitNode>) => {
    audioEngine.unlock();
    audioEngine.play('snap');
    const id = `${kind}-${Date.now().toString().slice(-4)}`;
    const newNode: CircuitNode = {
      id,
      kind,
      label: extra?.label ?? kind.toUpperCase(),
      x: 180 + (state.nodes.length * 48) % 440,
      y: 160 + (state.nodes.length * 36) % 240,
      voltage: kind === 'cell' ? 1.5 : undefined,
      closed: kind === 'switch' ? false : undefined,
      conductive: kind === 'material' ? true : undefined,
      ...extra,
    };
    commit({ ...state, nodes: [...state.nodes, newNode] });
  };

  const handlePinClick = (nodeId: string, pinId: string) => {
    audioEngine.unlock();
    if (!pendingPin) {
      setPendingPin({ nodeId, pinId });
      audioEngine.play('click');
      return;
    }
    if (pendingPin.nodeId === nodeId && pendingPin.pinId === pinId) {
      setPendingPin(null);
      return;
    }
    const edge: CircuitEdge = {
      id: `w-${Date.now().toString().slice(-5)}`,
      from: pendingPin,
      to: { nodeId, pinId },
    };
    audioEngine.play('snap');
    commit({ ...state, edges: [...state.edges, edge] });
    setPendingPin(null);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(70, Math.min(730, ((e.clientX - rect.left) / rect.width) * 800));
    const y = Math.max(60, Math.min(410, ((e.clientY - rect.top) / rect.height) * 460));
    setState((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === draggingId ? { ...n, x, y } : n)),
    }));
  };

  const handlePointerUp = () => {
    if (draggingId) {
      setDraggingId(null);
      onSaveJson(JSON.stringify(state));
    }
  };

  const handleExportPng = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1200;
      c.height = 690;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const a = document.createElement('a');
      a.download = 'medhavatika-circuit-sandbox.png';
      a.href = c.toDataURL('image/png');
      a.click();
      audioEngine.play('chime');
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-3 md:px-5 py-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Free Lab Sandbox</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Drag parts to move · Tap two green dots to connect a wire · Double-click a switch to toggle ON/OFF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5 ${
              result.status === 'CLOSED_LOOP'
                ? 'bg-teal-50 border-teal-200 text-verified'
                : result.status === 'SHORT_CIRCUIT' || result.status === 'POLARITY_CONFLICT'
                ? 'bg-rose-50 border-rose-200 text-fault'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            {result.status === 'SHORT_CIRCUIT' || result.status === 'POLARITY_CONFLICT' ? (
              <AlertTriangle className="w-3.5 h-3.5" />
            ) : (
              <Zap className="w-3.5 h-3.5" />
            )}
            {result.status === 'CLOSED_LOOP'
              ? `Closed circuit · ${result.totalVoltage.toFixed(1)}V`
              : result.status === 'SHORT_CIRCUIT'
              ? 'Warning: Short circuit!'
              : result.status === 'REVERSED_LED'
              ? 'LED connected backwards'
              : result.status === 'POLARITY_CONFLICT'
              ? 'Cells fighting (+ to +)'
              : result.status === 'NO_SOURCE'
              ? 'Add a battery cell'
              : 'Open circuit'}
          </span>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              audioEngine.play('click');
              commit(DEFAULT_SANDBOX);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 text-xs font-medium text-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-verified hover:bg-teal-700 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Save PNG
          </button>
        </div>
      </div>

      {/* Add Parts Shelf */}
      <div className="flex flex-wrap items-center gap-2 bg-white border border-gridline rounded-2xl p-3">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
          Add Part:
        </span>
        <button type="button" onClick={() => addNode('cell', { label: '1.5V Cell' })} className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-xs font-bold text-amber-950 inline-flex items-center gap-1">
          <Plus className="w-3 h-3" /> Cell 1.5V
        </button>
        <button type="button" onClick={() => addNode('bulb', { label: 'Bulb' })} className="px-3 py-1.5 rounded-lg bg-yellow-50 border border-yellow-300 text-xs font-bold text-ink inline-flex items-center gap-1">
          <Plus className="w-3 h-3" /> Bulb
        </button>
        <button type="button" onClick={() => addNode('led', { label: 'LED' })} className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-900 inline-flex items-center gap-1">
          <Plus className="w-3 h-3" /> LED
        </button>
        <button type="button" onClick={() => addNode('switch', { label: 'Switch', closed: false })} className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-xs font-bold text-ink inline-flex items-center gap-1">
          <Plus className="w-3 h-3" /> Switch
        </button>
        <button type="button" onClick={() => addNode('material', { label: 'Graphite', conductive: true })} className="px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-300 text-xs font-bold text-teal-900 inline-flex items-center gap-1">
          <Plus className="w-3 h-3" /> Conductor
        </button>
        <button type="button" onClick={() => addNode('material', { label: 'Rubber', conductive: false })} className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900 inline-flex items-center gap-1">
          <Plus className="w-3 h-3" /> Insulator
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.play('thud');
            commit({ nodes: [], edges: [] });
          }}
          className="ml-auto px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-bold text-fault inline-flex items-center gap-1"
        >
          <Trash2 className="w-3 h-3" /> Clear All
        </button>
      </div>

      {/* Interactive SVG Circuit Canvas */}
      <div className="blueprint-grid rounded-2xl border-2 border-gridline overflow-hidden shadow-sm">
        <svg
          ref={svgRef}
          viewBox="0 0 800 460"
          className="w-full h-auto max-h-[540px] touch-drag-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Wires */}
          {state.edges.map((edge) => {
            const nA = state.nodes.find((n) => n.id === edge.from.nodeId);
            const nB = state.nodes.find((n) => n.id === edge.to.nodeId);
            if (!nA || !nB) return null;
            const pA = getPinCoords(nA, edge.from.pinId);
            const pB = getPinCoords(nB, edge.to.pinId);
            const active = result.activeEdgeIds.includes(edge.id);
            return (
              <g
                key={edge.id}
                className="cursor-pointer"
                onClick={() => {
                  audioEngine.play('click');
                  commit({ ...state, edges: state.edges.filter((e) => e.id !== edge.id) });
                }}
              >
                <line
                  x1={pA.x}
                  y1={pA.y}
                  x2={pB.x}
                  y2={pB.y}
                  stroke={result.status === 'SHORT_CIRCUIT' && active ? '#EF4444' : active ? '#D97706' : '#64748B'}
                  strokeWidth={active ? 5 : 3.5}
                  strokeLinecap="round"
                />
                {active && (
                  <line
                    x1={pA.x}
                    y1={pA.y}
                    x2={pB.x}
                    y2={pB.y}
                    stroke="#FEF08A"
                    strokeWidth="2.5"
                    strokeDasharray="6 12"
                    className="animate-current"
                  />
                )}
              </g>
            );
          })}

          {/* Component Nodes */}
          {state.nodes.map((n) => {
            const x = n.x ?? 200;
            const y = n.y ?? 200;
            const [leftPin, rightPin] = getPinsForKind(n.kind);
            const pL = getPinCoords(n, leftPin);
            const pR = getPinCoords(n, rightPin);
            const isLit = result.litBulbIds.includes(n.id) || result.litLedIds.includes(n.id);

            return (
              <g key={n.id}>
                {/* Body draggable */}
                <g
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={() => setDraggingId(n.id)}
                  onDoubleClick={() => {
                    if (n.kind === 'switch') {
                      audioEngine.play('click');
                      commit({
                        ...state,
                        nodes: state.nodes.map((item) =>
                          item.id === n.id ? { ...item, closed: !item.closed } : item
                        ),
                      });
                    }
                  }}
                >
                  <rect
                    x={x - 42}
                    y={y - 26}
                    width="84"
                    height="52"
                    rx="12"
                    fill={
                      n.kind === 'cell'
                        ? '#FEF3C7'
                        : isLit
                        ? '#FEF08A'
                        : n.kind === 'material'
                        ? n.conductive
                          ? '#CCFBF1'
                          : '#FEE2E2'
                        : '#FFFFFF'
                    }
                    stroke={isLit ? '#D97706' : '#1E293B'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    fill="#1E293B"
                    fontSize="11"
                    fontWeight="700"
                    textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {n.kind === 'switch' ? (n.closed ? 'SW: ON' : 'SW: OFF') : n.label}
                  </text>
                  <text x={x - 32} y={y - 11} fill="#D97706" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {n.kind === 'cell' || n.kind === 'led' ? '+' : ''}
                  </text>
                  <text x={x + 26} y={y - 11} fill="#1E293B" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {n.kind === 'cell' || n.kind === 'led' ? '−' : ''}
                  </text>
                </g>

                {/* Terminal Pin Halos (44px+ friendly hit area) */}
                {[
                  { pin: leftPin, pt: pL },
                  { pin: rightPin, pt: pR },
                ].map(({ pin, pt }) => {
                  const isPending = pendingPin?.nodeId === n.id && pendingPin?.pinId === pin;
                  return (
                    <g
                      key={pin}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePinClick(n.id, pin);
                      }}
                    >
                      <circle cx={pt.x} cy={pt.y} r="16" fill="transparent" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="8"
                        fill={isPending ? '#D97706' : '#FFFFFF'}
                        stroke={isPending ? '#1E293B' : '#0D9488'}
                        strokeWidth="2.5"
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
