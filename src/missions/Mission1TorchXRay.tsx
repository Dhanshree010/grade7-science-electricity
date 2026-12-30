import React, { useMemo, useState } from 'react';
import { Eye, Power, CheckCircle2 } from 'lucide-react';
import { MissionShell } from '../components/MissionShell';
import { solveCircuit } from '../engine/solveCircuit';
import { audioEngine } from '../engine/audioEngine';
import type { Dict } from '../data/missions';

interface Mission1Props {
  dict: Dict;
  alreadyDone: boolean;
  blinkerOpen: boolean;
  onDismissBlinker: () => void;
  onBack?: () => void;
  onReset?: () => void;
  onSolve: (note: string) => void;
  onNext: () => void;
}

const PART_INFO: Record<string, { title: string; desc: string }> = {
  casing: {
    title: 'Plastic Casing',
    desc: 'Insulating outer shell that protects your hand and holds parts tightly.',
  },
  cells: {
    title: 'Two 1.5 V Dry Cells (3.0 V)',
    desc: 'Stacked positive (+) metal cap to negative (−) flat disc to push current.',
  },
  strip: {
    title: 'Brass Contact Strip',
    desc: 'A flat metal conductor carrying current from the cell base up to the switch.',
  },
  switch: {
    title: 'Slide Switch',
    desc: 'Bridges the tiny air gap when pushed ON—opens the path when slid OFF.',
  },
  bulb: {
    title: 'Incandescent Bulb & Reflector',
    desc: 'The tungsten filament glows white-hot; the curved reflector focuses the beam.',
  },
};

export const Mission1TorchXRay: React.FC<Mission1Props> = ({
  dict,
  alreadyDone,
  blinkerOpen,
  onDismissBlinker,
  onBack,
  onReset,
  onSolve,
  onNext,
}) => {
  const [xrayPct, setXrayPct] = useState(35);
  const [switchOn, setSwitchOn] = useState(false);
  const [selectedPart, setSelectedPart] = useState<string>('strip');
  const [inspected, setInspected] = useState<string[]>([]);

  const result = useMemo(() => {
    const nodes = [
      { id: 'c1', kind: 'cell' as const, voltage: 1.5 },
      { id: 'c2', kind: 'cell' as const, voltage: 1.5 },
      { id: 'sw', kind: 'switch' as const, closed: switchOn },
      { id: 'b1', kind: 'bulb' as const },
    ];
    const edges = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'c2', pinId: 'neg' } },
      { id: 'e2', from: { nodeId: 'c2', pinId: 'pos' }, to: { nodeId: 'b1', pinId: 'a' } },
      { id: 'e3', from: { nodeId: 'b1', pinId: 'b' }, to: { nodeId: 'sw', pinId: 'a' } },
      { id: 'e4', from: { nodeId: 'sw', pinId: 'b' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    return solveCircuit(nodes, edges);
  }, [switchOn]);

  const isComplete = alreadyDone || (xrayPct >= 60 && switchOn && result.status === 'CLOSED_LOOP');

  const handleToggleSwitch = () => {
    audioEngine.unlock();
    const next = !switchOn;
    setSwitchOn(next);
    audioEngine.play('click');
    if (next && xrayPct >= 60) {
      audioEngine.play('chime');
      onSolve(dict.missions['1'].note);
    }
  };

  const handlePartClick = (id: string) => {
    audioEngine.unlock();
    audioEngine.play('snap');
    setSelectedPart(id);
    if (!inspected.includes(id)) setInspected((p) => [...p, id]);
  };

  const clipWidth = (xrayPct / 100) * 640;

  return (
    <MissionShell
      missionId={1}
      dict={dict}
      isComplete={isComplete}
      blinkerOpen={blinkerOpen}
      onBack={onBack}
      onReset={onReset}
      onDismissBlinker={onDismissBlinker}
      onCompleteAndNext={onNext}
      dockContent={
        <div className="space-y-3">
          {/* X-Ray Lens Slider */}
          <div className="bg-white border border-gridline rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-ink">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-copper" />
                X-Ray Cutaway Lens
              </span>
              <span className="font-mono text-copper">{xrayPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={xrayPct}
              onChange={(e) => {
                const v = Number(e.target.value);
                setXrayPct(v);
                if (v >= 60 && switchOn && !alreadyDone) {
                  audioEngine.play('chime');
                  onSolve(dict.missions['1'].note);
                }
              }}
              className="w-full accent-amber-600 cursor-pointer"
              aria-label="X-Ray cutaway reveal slider"
            />
            <button
              type="button"
              onClick={handleToggleSwitch}
              className={`w-full py-2.5 px-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition border-2 ${
                switchOn
                  ? 'bg-verified border-verified text-white shadow'
                  : 'bg-slate-50 border-slate-300 text-ink hover:border-copper'
              }`}
            >
              <Power className="w-4 h-4" />
              Slide Switch: {switchOn ? 'ON (Closed)' : 'OFF (Open)'}
            </button>
          </div>

          {/* Selected Part Inspector */}
          <div className="bg-white border border-gridline rounded-2xl p-4">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Component Inspector ({inspected.length}/5)
            </div>
            <h3 className="text-sm font-bold text-ink mt-1">{PART_INFO[selectedPart].title}</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {PART_INFO[selectedPart].desc}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {Object.keys(PART_INFO).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handlePartClick(k)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition ${
                    selectedPart === k
                      ? 'bg-amber-50 border-copper text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {inspected.includes(k) && <CheckCircle2 className="w-3 h-3 inline mr-0.5 text-verified" />}
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div className="space-y-3">
        {/* Status strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
            X-Ray View: {xrayPct}% {xrayPct >= 60 ? '· Inside visible' : '· Slide past 60%'}
          </span>
          <span
            className={`font-semibold px-2.5 py-1 rounded-md border ${
              result.status === 'CLOSED_LOOP'
                ? 'bg-teal-50 border-teal-200 text-verified'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            {result.status === 'CLOSED_LOOP'
              ? `Torch ON · Closed circuit (${result.totalVoltage.toFixed(1)}V)`
              : 'Torch OFF · Open switch'}
          </span>
        </div>

        {/* Interactive Cutaway Torch SVG */}
        <div
          className={`rounded-2xl border-2 p-2 transition-colors duration-300 ${
            switchOn ? 'bg-slate-900 border-amber-400/60' : 'bg-slate-950 border-slate-800'
          }`}
        >
          <svg viewBox="0 0 820 340" className="w-full h-auto">
            <defs>
              <clipPath id="xrayClip">
                <rect x="40" y="20" width={clipWidth} height="300" />
              </clipPath>
              <radialGradient id="torchBeam" cx="0%" cy="50%" r="100%">
                <stop offset="0%" stopColor="#FACC15" stopOpacity="0.82" />
                <stop offset="45%" stopColor="#FEF08A" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Light Beam when switch is ON */}
            {switchOn && (
              <polygon
                points="580,145 815,30 815,310 580,195"
                fill="url(#torchBeam)"
                className="animate-soft-pulse"
              />
            )}

            {/* Opaque Torch Shell (base layer) */}
            <g className="cursor-pointer" onClick={() => handlePartClick('casing')}>
              <rect x="75" y="105" width="420" height="130" rx="22" fill="#334155" stroke="#94A3B8" strokeWidth="3" />
              <polygon points="495,105 585,68 585,272 495,235" fill="#475569" stroke="#94A3B8" strokeWidth="3" />
              <ellipse cx="585" cy="170" rx="10" ry="102" fill={switchOn ? '#FEF08A' : '#1E293B'} stroke="#CBD5E1" strokeWidth="2.5" />
              <text x="270" y="176" fill="#CBD5E1" fontSize="15" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
                OUTER CASING — SLIDE X-RAY LENS →
              </text>
            </g>

            {/* X-Ray Internal Cutaway Layer */}
            <g clipPath="url(#xrayClip)">
              {/* Translucent shell outline */}
              <rect x="75" y="105" width="420" height="130" rx="22" fill="#F8FAFC" stroke="#1E293B" strokeWidth="3" />
              <polygon points="495,105 585,68 585,272 495,235" fill="#E2E8F0" stroke="#1E293B" strokeWidth="3" />

              {/* Rear spring */}
              <polyline
                points="94,170 106,152 116,188 126,152 136,188 148,170"
                fill="none"
                stroke="#64748B"
                strokeWidth="4"
                strokeLinejoin="round"
              />

              {/* Two 1.5V Dry Cells (+ to -) */}
              <g className="cursor-pointer" onClick={() => handlePartClick('cells')}>
                {/* Cell 1 */}
                <rect x="150" y="132" width="136" height="76" rx="8" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.5" />
                <rect x="150" y="132" width="34" height="76" rx="6" fill="#1E293B" />
                <rect x="286" y="154" width="12" height="32" rx="3" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
                <text x="167" y="176" fill="#FFFFFF" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">−</text>
                <text x="266" y="176" fill="#1E293B" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">+</text>
                <text x="224" y="152" fill="#92400E" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">1.5V CELL 1</text>

                {/* Cell 2 */}
                <rect x="300" y="132" width="136" height="76" rx="8" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.5" />
                <rect x="300" y="132" width="34" height="76" rx="6" fill="#1E293B" />
                <rect x="436" y="154" width="12" height="32" rx="3" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
                <text x="317" y="176" fill="#FFFFFF" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">−</text>
                <text x="416" y="176" fill="#1E293B" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">+</text>
                <text x="374" y="152" fill="#92400E" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">1.5V CELL 2</text>
              </g>

              {/* Brass Contact Strip (bottom return path) */}
              <g className="cursor-pointer" onClick={() => handlePartClick('strip')}>
                <path
                  d="M94 170 L94 256 L472 256 L472 190"
                  fill="none"
                  stroke="#B45309"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {switchOn && (
                  <path
                    d="M94 170 L94 256 L472 256 L472 190"
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth="4"
                    strokeDasharray="6 12"
                    className="animate-current"
                  />
                )}
              </g>

              {/* Top contact wire + gap bridged by switch */}
              <path
                d="M270 100 L270 120 M270 120 L488 120 L488 152"
                fill="none"
                stroke="#B45309"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {switchOn && (
                <path
                  d="M270 100 L270 120 L488 120 L488 152"
                  fill="none"
                  stroke="#FEF08A"
                  strokeWidth="3"
                  strokeDasharray="5 11"
                  className="animate-current"
                />
              )}

              {/* Bulb + Reflector */}
              <g className="cursor-pointer" onClick={() => handlePartClick('bulb')}>
                <path
                  d="M500 118 Q530 170 500 222 L578 260 L578 80 Z"
                  fill={switchOn ? '#FEF08A' : '#CBD5E1'}
                  fillOpacity={switchOn ? 0.5 : 0.4}
                  stroke="#64748B"
                  strokeWidth="2"
                />
                <rect x="450" y="152" width="38" height="36" rx="4" fill="#94A3B8" stroke="#1E293B" strokeWidth="2.5" />
                <circle
                  cx="514"
                  cy="170"
                  r="28"
                  fill={switchOn ? '#FEF08A' : '#F8FAFC'}
                  stroke={switchOn ? '#D97706' : '#1E293B'}
                  strokeWidth="2.5"
                />
                <path
                  d="M494 170 L504 170 L509 156 L515 182 L521 156 L526 170 L535 170"
                  fill="none"
                  stroke={switchOn ? '#EA580C' : '#475569'}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </g>

              <text x="280" y="284" fill="#FDE68A" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
                {switchOn ? '● ● ● CONTINUOUS CLOSED PATH (CURRENT FLOWING)' : '○ ○ ○ PATH OPEN — TOGGLE SWITCH ON'}
              </text>
            </g>

            {/* Interactive Slide Switch always clickable on top */}
            <g className="cursor-pointer" onClick={handleToggleSwitch}>
              <rect x="242" y="76" width="96" height="28" rx="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
              <rect
                x={switchOn ? 286 : 246}
                y="80"
                width="48"
                height="20"
                rx="6"
                fill={switchOn ? '#0D9488' : '#64748B'}
              />
              <text
                x={switchOn ? 310 : 270}
                y="94"
                fill="#FFFFFF"
                fontSize="10.5"
                fontWeight="700"
                textAnchor="middle"
                fontFamily="JetBrains Mono, monospace"
              >
                {switchOn ? 'ON' : 'OFF'}
              </text>
            </g>

            {/* X-Ray lens vertical scan line */}
            {xrayPct > 0 && xrayPct < 100 && (
              <g pointerEvents="none">
                <line
                  x1={40 + clipWidth}
                  y1="26"
                  x2={40 + clipWidth}
                  y2="314"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                <rect
                  x={40 + clipWidth - 28}
                  y="18"
                  width="56"
                  height="20"
                  rx="6"
                  fill="#0284C7"
                />
                <text
                  x={40 + clipWidth}
                  y="31"
                  fill="#FFFFFF"
                  fontSize="9.5"
                  fontWeight="700"
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                >
                  X-RAY
                </text>
              </g>
            )}
          </svg>
        </div>

        <p className="text-xs text-slate-500 text-center">
          Tip: Tap any part inside the torch (cells, brass strip, bulb, casing) or click the slide switch right on top!
        </p>
      </div>
    </MissionShell>
  );
};
