import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Scissors,
  Search,
  Wrench,
} from 'lucide-react';
import duelEn from './i18n/en.json';
import { solveCircuit } from '../engine/solveCircuit';
import type { SabotageType } from './duelTypes';
import { audioEngine } from '../engine/audioEngine';

interface Round3Props {
  phase: 'plant' | 'fix';
  timeLeftSec: number;
  opponentName: string;
  opponentFaultForMe: SabotageType;
  myPlantedFault: SabotageType | null;
  opponentFixed: boolean;
  hintOpen: boolean;
  onPlant: (fault: SabotageType) => void;
  onFixed: (elapsedMs: number) => void;
}

const SABOTAGE_LIST: SabotageType[] = [
  'flip_led',
  'rubber_bridge',
  'unstripped_wire',
  'reversed_cell',
  'fused_bulb',
];

type ToolId = 'magnifier' | 'stripper' | 'repair';

export const Round3SabotageFix: React.FC<Round3Props> = ({
  phase,
  timeLeftSec,
  opponentName,
  opponentFaultForMe,
  myPlantedFault,
  opponentFixed,
  hintOpen,
  onPlant,
  onFixed,
}) => {
  const [selectedPlant, setSelectedPlant] = useState<SabotageType>('flip_led');
  const [tool, setTool] = useState<ToolId>('magnifier');
  const [inspected, setInspected] = useState(false);
  const [faultFixed, setFaultFixed] = useState(false);
  const [fixStartMs, setFixStartMs] = useState<number>(() => Date.now());
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (phase === 'fix') {
      setFixStartMs(Date.now());
      setInspected(false);
      setFaultFixed(false);
      setTool('magnifier');
      setFeedback(null);
    }
  }, [phase]);

  useEffect(() => {
    if (timeLeftSec <= 5 && timeLeftSec > 0 && !faultFixed) {
      audioEngine.play('tick');
    }
  }, [timeLeftSec, faultFixed]);

  // Run real solveCircuit() solver on Phase B board
  const circuitRes = useMemo(() => {
    const activeFault = faultFixed ? null : opponentFaultForMe;
    const nodes = [
      { id: 'c1', kind: 'cell' as const, voltage: 1.5 },
      { id: 'c2', kind: 'cell' as const, voltage: 1.5 },
      {
        id: 'bridge',
        kind: 'material' as const,
        conductive: activeFault !== 'rubber_bridge',
        label: activeFault === 'rubber_bridge' ? 'Rubber' : 'Brass',
      },
      {
        id: 'bulb',
        kind: 'bulb' as const,
        fused: activeFault === 'fused_bulb',
      },
      { id: 'led', kind: 'led' as const },
    ];
    const edges = [
      {
        id: 'e-cells',
        from: { nodeId: 'c1', pinId: 'pos' },
        to: {
          nodeId: 'c2',
          pinId: activeFault === 'reversed_cell' ? 'pos' : 'neg',
        },
      },
      {
        id: 'e-bridge',
        from: { nodeId: 'c2', pinId: activeFault === 'reversed_cell' ? 'neg' : 'pos' },
        to: { nodeId: 'bridge', pinId: 'a' },
        insulatedEnds: activeFault === 'unstripped_wire',
      },
      {
        id: 'e-bulb',
        from: { nodeId: 'bridge', pinId: 'b' },
        to: { nodeId: 'bulb', pinId: 'a' },
      },
      {
        id: 'e-led-in',
        from: { nodeId: 'bulb', pinId: 'b' },
        to: {
          nodeId: 'led',
          pinId: activeFault === 'flip_led' ? 'cathode' : 'anode',
        },
      },
      {
        id: 'e-led-out',
        from: {
          nodeId: 'led',
          pinId: activeFault === 'flip_led' ? 'anode' : 'cathode',
        },
        to: { nodeId: 'c1', pinId: 'neg' },
      },
    ];
    return solveCircuit(nodes, edges);
  }, [faultFixed, opponentFaultForMe]);

  const handleBoardTap = () => {
    if (phase !== 'fix' || faultFixed) return;
    audioEngine.unlock();

    if (tool === 'magnifier') {
      audioEngine.play('snap');
      setInspected(true);
      const info = duelEn.rounds.r3.sabotages[opponentFaultForMe];
      setFeedback(`Found it! ${info.name}: ${info.desc}`);
      return;
    }

    const neededTool: ToolId = opponentFaultForMe === 'unstripped_wire' ? 'stripper' : 'repair';
    if (tool === neededTool) {
      audioEngine.play('success');
      setFaultFixed(true);
      setInspected(true);
      setFeedback('Circuit repaired! Current is flowing and both lamps glow.');
      const elapsed = Date.now() - fixStartMs;
      setTimeout(() => onFixed(elapsed), 550);
    } else {
      audioEngine.play('buzz');
      setFeedback(
        opponentFaultForMe === 'unstripped_wire'
          ? 'That tool cannot remove plastic insulation! Try the Wire Stripper.'
          : 'Wrong tool for this fault! Inspect with Magnifying Glass or pick Replace / Flip Part.'
      );
    }
  };

  if (phase === 'plant') {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs font-mono font-semibold text-copper">
                {duelEn.rounds.r3.label} · {duelEn.rounds.r3.plantPhase}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink">{duelEn.rounds.r3.plantSub}</h2>
            </div>
            <span className="font-mono text-sm font-bold px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-ink">
              {timeLeftSec}s
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SABOTAGE_LIST.map((id) => {
              const info = duelEn.rounds.r3.sabotages[id];
              const active = selectedPlant === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={Boolean(myPlantedFault)}
                  onClick={() => {
                    audioEngine.play('click');
                    setSelectedPlant(id);
                  }}
                  className={`min-h-[96px] text-left p-4 rounded-xl border-2 transition ${
                    active
                      ? 'border-copper bg-amber-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-bold text-ink">{info.name}</div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{info.desc}</p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={Boolean(myPlantedFault)}
            onClick={() => {
              audioEngine.unlock();
              audioEngine.play('snap');
              onPlant(selectedPlant);
            }}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-verified hover:bg-teal-700 text-white text-sm font-semibold disabled:bg-slate-200 disabled:text-slate-500 transition"
          >
            <Lock className="w-4 h-4" />
            {myPlantedFault
              ? `Fault planted secretly! Waiting for ${opponentName}...`
              : 'Plant Secret Fault & Start Repair Race'}
          </button>
        </div>
      </div>
    );
  }

  const lit = circuitRes.status === 'CLOSED_LOOP';
  const f = faultFixed ? null : opponentFaultForMe;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <section className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="text-xs font-mono font-semibold text-copper">
              {duelEn.rounds.r3.label} · {duelEn.rounds.r3.fixPhase}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-ink">{duelEn.rounds.r3.fixSub}</h2>
          </div>
          <div className="flex items-center gap-2">
            {opponentFixed && (
              <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                {opponentName} fixed theirs!
              </span>
            )}
            <span
              className={`font-mono text-sm font-bold px-3 py-1 rounded-lg border ${
                timeLeftSec <= 10
                  ? 'bg-rose-50 border-rose-200 text-fault'
                  : 'bg-slate-50 border-slate-200 text-ink'
              }`}
            >
              {timeLeftSec}s
            </span>
          </div>
        </div>

        {/* Status Banner */}
        <div
          className={`rounded-xl px-3.5 py-2.5 border text-xs sm:text-sm flex items-center gap-2 ${
            lit
              ? 'bg-teal-50 border-teal-200 text-teal-900 font-semibold'
              : feedback?.includes('Wrong') || feedback?.includes('cannot')
              ? 'bg-rose-50 border-rose-200 text-rose-900 font-medium'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          {lit ? (
            <CheckCircle2 className="w-4 h-4 text-verified shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-copper shrink-0" />
          )}
          <span>
            {feedback ??
              `Select a tool on the right, then tap the circuit board to inspect or repair!`}
          </span>
        </div>

        {/* Interactive Sabotaged Circuit Board */}
        <button
          type="button"
          onClick={handleBoardTap}
          className="w-full text-left blueprint-grid rounded-xl border-2 border-slate-200 hover:border-copper p-3 sm:p-5 transition touch-drag-none"
          aria-label="Tap circuit board to apply selected tool"
        >
          <svg viewBox="0 0 640 240" className="w-full h-auto max-h-[270px]">
            {/* Outer loop */}
            <path d="M90 120 V46 H540 V194 H90 V120" fill="none" stroke="#D97706" strokeWidth="5" />
            {lit && (
              <path
                d="M90 120 V46 H540 V194 H90 V120"
                fill="none"
                stroke="#FEF08A"
                strokeWidth="3"
                strokeDasharray="6 14"
                className="animate-current"
              />
            )}

            {/* Two series cells (top) */}
            <g>
              <rect x="175" y="24" width="90" height="44" rx="6" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.2" />
              <rect x="175" y="24" width="24" height="44" rx="4" fill="#1E293B" />
              <text x="187" y="52" fill="#FFF" fontSize="14" textAnchor="middle" fontFamily="JetBrains Mono, monospace">−</text>
              <text x="245" y="52" fill="#1E293B" fontSize="14" textAnchor="middle" fontFamily="JetBrains Mono, monospace">+</text>

              <rect x="285" y="24" width="90" height="44" rx="6" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.2" />
              <rect
                x={f === 'reversed_cell' ? 351 : 285}
                y="24"
                width="24"
                height="44"
                rx="4"
                fill="#1E293B"
              />
              <text
                x={f === 'reversed_cell' ? 305 : 355}
                y="52"
                fill="#1E293B"
                fontSize="14"
                textAnchor="middle"
                fontFamily="JetBrains Mono, monospace"
              >
                +
              </text>
              <text
                x={f === 'reversed_cell' ? 363 : 297}
                y="52"
                fill="#FFF"
                fontSize="14"
                textAnchor="middle"
                fontFamily="JetBrains Mono, monospace"
              >
                −
              </text>
              {inspected && f === 'reversed_cell' && (
                <circle cx="275" cy="46" r="24" fill="none" stroke="#EF4444" strokeWidth="3" strokeDasharray="5 3" />
              )}
            </g>

            {/* Bridge / Wire tip (bottom) */}
            <g>
              {f === 'rubber_bridge' ? (
                <rect x="235" y="176" width="120" height="36" rx="8" fill="#F472B6" stroke="#1E293B" strokeWidth="2.2" />
              ) : f === 'unstripped_wire' ? (
                <rect x="235" y="182" width="120" height="24" rx="6" fill={inspected ? '#2563EB' : '#3B82F6'} stroke="#1E293B" strokeWidth="2.2" />
              ) : (
                <rect x="235" y="184" width="120" height="20" rx="5" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
              )}
              <text x="295" y="198" fill="#1E293B" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
                {f === 'rubber_bridge'
                  ? inspected ? 'RUBBER ERASER' : 'BRIDGE'
                  : f === 'unstripped_wire'
                  ? inspected ? 'PLASTIC JACKET' : 'WIRE END'
                  : 'BRASS STRIP'}
              </text>
              {inspected && (f === 'rubber_bridge' || f === 'unstripped_wire') && (
                <rect x="224" y="168" width="142" height="52" rx="10" fill="none" stroke="#EF4444" strokeWidth="3" strokeDasharray="5 3" />
              )}
            </g>

            {/* Incandescent Bulb (left) */}
            <g>
              {lit && <circle cx="90" cy="120" r="38" fill="#FACC15" fillOpacity="0.45" className="animate-soft-pulse" />}
              <circle cx="90" cy="120" r="24" fill={lit ? '#FEF08A' : '#FFFFFF'} stroke="#1E293B" strokeWidth="2.5" />
              {f === 'fused_bulb' ? (
                <path d="M78 124 L84 110 M102 124 L96 112" stroke="#EF4444" strokeWidth="2.6" strokeLinecap="round" />
              ) : (
                <path d="M78 124 L84 108 L90 122 L96 108 L102 124" fill="none" stroke={lit ? '#EA580C' : '#475569'} strokeWidth="2.4" />
              )}
              {inspected && f === 'fused_bulb' && (
                <circle cx="90" cy="120" r="34" fill="none" stroke="#EF4444" strokeWidth="3" strokeDasharray="5 3" />
              )}
            </g>

            {/* Green LED (right) */}
            <g>
              {lit && <circle cx="540" cy="120" r="36" fill="#4ADE80" fillOpacity="0.4" className="animate-soft-pulse" />}
              <path d="M522 134 V112 A18 18 0 0 1 558 112 V134 Z" fill={lit ? '#4ADE80' : '#DCFCE7'} stroke="#15803D" strokeWidth="2.4" />
              <text x="540" y="156" fill={f === 'flip_led' ? '#EF4444' : '#0D9488'} fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
                {f === 'flip_led' ? 'LED (−/+)' : 'LED (+/−)'}
              </text>
              {inspected && f === 'flip_led' && (
                <circle cx="540" cy="124" r="34" fill="none" stroke="#EF4444" strokeWidth="3" strokeDasharray="5 3" />
              )}
            </g>
          </svg>
        </button>
      </section>

      {/* Repair Tools Dock */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-3">
        {hintOpen && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed">
            <strong>Hint:</strong> {duelEn.rounds.r3.hint}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Repair Tools
          </div>
          {(
            [
              { id: 'magnifier' as ToolId, label: duelEn.rounds.r3.tools.magnifier, icon: <Search className="w-4 h-4" /> },
              { id: 'stripper' as ToolId, label: duelEn.rounds.r3.tools.stripper, icon: <Scissors className="w-4 h-4" /> },
              { id: 'repair' as ToolId, label: duelEn.rounds.r3.tools.repair, icon: <Wrench className="w-4 h-4" /> },
            ]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                audioEngine.play('click');
                setTool(t.id);
              }}
              className={`w-full min-h-[46px] px-3.5 rounded-xl border-2 text-xs font-bold flex items-center gap-2.5 transition ${
                tool === t.id
                  ? 'border-verified bg-teal-50 text-verified'
                  : 'border-slate-200 bg-slate-50 text-ink hover:border-slate-300'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
};
