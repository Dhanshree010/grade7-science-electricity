import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Search,
  Wrench,
  RotateCw,
  Scissors,
  Lightbulb,
  ToggleRight,
  Radio,
} from 'lucide-react';
import { MissionShell } from '../components/MissionShell';
import { FilamentBulbSvg, LedSvg } from '../components/HardwareSvgs';
import { audioEngine } from '../engine/audioEngine';
import type { Dict } from '../data/missions';

interface Mission4Props {
  dict: Dict;
  alreadyDone: boolean;
  blinkerOpen: boolean;
  onDismissBlinker: () => void;
  onBack?: () => void;
  onReset?: () => void;
  onSolve: (note: string) => void;
  onNext: () => void;
}

type ToolId = 'bulb' | 'stripper' | 'clip' | 'flip' | 'switch';

interface FaultCase {
  id: number;
  title: string;
  clue: string;
  zoomFinding: string;
  tool: ToolId;
}

const FAULTS: FaultCase[] = [
  {
    id: 0,
    title: 'Setup A: Silent Glass Bulb',
    clue: 'Switch is ON and wires are tight, yet the bulb stays dark.',
    zoomFinding: 'Broken tungsten filament inside the bulb (fused bulb)!',
    tool: 'bulb',
  },
  {
    id: 1,
    title: 'Setup B: Fresh Blue Wire',
    clue: 'Brand new wire connected, bulb is healthy—nothing happens.',
    zoomFinding: 'Plastic insulation jacket is still covering the copper end!',
    tool: 'stripper',
  },
  {
    id: 2,
    title: 'Setup C: Flickering Joint',
    clue: 'Wires look right, but the current keeps dropping.',
    zoomFinding: 'Loose alligator clip hovering 2 mm off the metal disc.',
    tool: 'clip',
  },
  {
    id: 3,
    title: 'Setup D: Dark Green LED',
    clue: 'A healthy battery and closed switch—LED refuses to glow.',
    zoomFinding: 'Shorter (−) leg is wired to (+). Reversed polarity!',
    tool: 'flip',
  },
  {
    id: 4,
    title: 'Setup E: Half-Built Loop',
    clue: 'Everything is healthy and stripped, but there is an air gap.',
    zoomFinding: 'The safety-pin switch is pivoted OPEN.',
    tool: 'switch',
  },
];

const TOOLS: Array<{ id: ToolId; label: string; icon: React.ReactNode }> = [
  { id: 'bulb', label: 'Spare Bulb', icon: <Lightbulb className="w-3.5 h-3.5" /> },
  { id: 'stripper', label: 'Wire Stripper', icon: <Scissors className="w-3.5 h-3.5" /> },
  { id: 'clip', label: 'Tighten Clip', icon: <Wrench className="w-3.5 h-3.5" /> },
  { id: 'flip', label: 'Flip LED', icon: <RotateCw className="w-3.5 h-3.5" /> },
  { id: 'switch', label: 'Close Switch', icon: <ToggleRight className="w-3.5 h-3.5" /> },
];

export const Mission4CircuitSwitch: React.FC<Mission4Props> = ({
  dict,
  alreadyDone,
  blinkerOpen,
  onDismissBlinker,
  onBack,
  onReset,
  onSolve,
  onNext,
}) => {
  const [selectedTool, setSelectedTool] = useState<ToolId>('bulb');
  const [zoomedId, setZoomedId] = useState<number | null>(null);
  const [fixedIds, setFixedIds] = useState<number[]>([]);
  const [streak, setStreak] = useState(0);
  const [doctorMsg, setDoctorMsg] = useState<string>('Pick the magnifying glass or a repair tool to fix all 5 circuits.');

  // Corkboard SOS Switch state
  const [pinClosed, setPinClosed] = useState(false);
  const [morseSeq, setMorseSeq] = useState('');
  const pressStartRef = useRef<number | null>(null);
  const sosUnlocked = morseSeq.includes('...---...');

  const allFixed = fixedIds.length === FAULTS.length;
  const isComplete = alreadyDone || (allFixed && sosUnlocked);

  const handleApplyTool = (fault: FaultCase) => {
    audioEngine.unlock();
    if (fixedIds.includes(fault.id)) return;

    if (selectedTool === fault.tool) {
      audioEngine.play('chime');
      const next = [...fixedIds, fault.id];
      setFixedIds(next);
      setStreak((s) => s + 1);
      setDoctorMsg(`Fixed ${fault.title}! ${fault.zoomFinding}`);
      if (next.length === FAULTS.length && sosUnlocked && !alreadyDone) {
        onSolve(dict.missions['4'].note);
      }
    } else {
      audioEngine.play('buzz');
      setStreak(0);
      setZoomedId(fault.id);
      setDoctorMsg(`Not quite! Inspect closer: ${fault.zoomFinding}`);
    }
  };

  const handlePinDown = () => {
    audioEngine.unlock();
    setPinClosed(true);
    pressStartRef.current = performance.now();
    audioEngine.startMorseTone(650);
  };

  const handlePinUp = () => {
    if (!pinClosed) return;
    setPinClosed(false);
    audioEngine.stopMorseTone();
    const dur = pressStartRef.current ? performance.now() - pressStartRef.current : 100;
    pressStartRef.current = null;
    const symbol = dur >= 220 ? '-' : '.';
    const nextSeq = (morseSeq + symbol).slice(-12);
    setMorseSeq(nextSeq);
    if (nextSeq.includes('...---...')) {
      audioEngine.play('success');
      if (allFixed && !alreadyDone) {
        onSolve(dict.missions['4'].note);
      }
    }
  };

  const handleDemoSos = () => {
    audioEngine.unlock();
    setMorseSeq('...---...');
    audioEngine.play('success');
    if (allFixed && !alreadyDone) {
      onSolve(dict.missions['4'].note);
    }
  };

  return (
    <MissionShell
      missionId={4}
      dict={dict}
      isComplete={isComplete}
      blinkerOpen={blinkerOpen}
      onBack={onBack}
      onReset={onReset}
      onDismissBlinker={onDismissBlinker}
      onCompleteAndNext={onNext}
      dockContent={
        <div className="space-y-3">
          <div className="bg-white border border-gridline rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <span>Workbench Tools</span>
              <span className="font-mono text-copper">Streak: {streak}</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {TOOLS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    audioEngine.play('click');
                    setSelectedTool(t.id);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition ${
                    selectedTool === t.id
                      ? 'border-copper bg-amber-50 text-amber-950 ring-2 ring-amber-100'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gridline rounded-2xl p-4 text-xs space-y-1.5">
            <div className="font-extrabold text-slate-500 uppercase tracking-wider text-[11px]">
              Progress
            </div>
            <div className="flex items-center gap-2 font-semibold text-ink">
              <CheckCircle2 className={`w-4 h-4 ${allFixed ? 'text-verified' : 'text-slate-300'}`} />
              Circuit Doctor ({fixedIds.length}/5 fixed)
            </div>
            <div className="flex items-center gap-2 font-semibold text-ink">
              <CheckCircle2 className={`w-4 h-4 ${sosUnlocked ? 'text-verified' : 'text-slate-300'}`} />
              SOS Morse Switch ({sosUnlocked ? 'Sent!' : '••• ——— •••'})
            </div>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Part A: Circuit Doctor */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-ink">
              Part A: Circuit Doctor — Diagnose &amp; Repair All 5 Setups
            </h2>
            <span className="text-xs font-mono font-bold text-slate-600">{doctorMsg}</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FAULTS.map((f) => {
              const fixed = fixedIds.includes(f.id);
              const zoomed = zoomedId === f.id;
              return (
                <div
                  key={f.id}
                  className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5 transition ${
                    fixed
                      ? 'border-verified bg-teal-50/70'
                      : 'border-gridline bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-ink">{f.title}</span>
                    {fixed ? (
                      <CheckCircle2 className="w-4 h-4 text-verified shrink-0" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.play('snap');
                          setZoomedId(zoomed ? null : f.id);
                        }}
                        className="p-1 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-copper"
                        title="Magnifying Glass Inspect"
                      >
                        <Search className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Mini visual fault preview */}
                  <div className="h-16 rounded-xl bg-white border border-gridline flex items-center justify-center">
                    {f.id === 0 && <FilamentBulbSvg lit={fixed} fused={!fixed} className="w-11 h-12" />}
                    {f.id === 1 && (
                      <svg viewBox="0 0 110 34" className="w-24 h-8">
                        <line x1="6" y1="17" x2="104" y2="17" stroke="#D97706" strokeWidth="4" />
                        {!fixed && <rect x="18" y="10" width="74" height="14" rx="5" fill="#2563EB" opacity="0.85" />}
                        <circle cx="10" cy="17" r="4" fill={fixed ? '#0D9488' : '#64748B'} />
                        <circle cx="100" cy="17" r="4" fill={fixed ? '#0D9488' : '#64748B'} />
                      </svg>
                    )}
                    {f.id === 2 && (
                      <svg viewBox="0 0 110 34" className="w-24 h-8">
                        <line x1="8" y1="17" x2={fixed ? 60 : 48} y2="17" stroke="#D97706" strokeWidth="4" />
                        <rect x="60" y="9" width="38" height="16" rx="4" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
                        {!fixed && <circle cx="54" cy="17" r="5" fill="none" stroke="#EF4444" strokeWidth="2" strokeDasharray="3 2" />}
                      </svg>
                    )}
                    {f.id === 3 && <LedSvg lit={fixed} flipped={!fixed} className="w-11 h-12" />}
                    {f.id === 4 && (
                      <svg viewBox="0 0 110 34" className="w-24 h-8">
                        <line x1="8" y1="22" x2="36" y2="22" stroke="#1E293B" strokeWidth="3" />
                        <line x1="74" y1="22" x2="102" y2="22" stroke="#1E293B" strokeWidth="3" />
                        <circle cx="36" cy="22" r="4.5" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
                        <circle cx="74" cy="22" r="4.5" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
                        <line
                          x1="36"
                          y1="22"
                          x2={fixed ? 74 : 62}
                          y2={fixed ? 22 : 6}
                          stroke={fixed ? '#0D9488' : '#475569'}
                          strokeWidth="4"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </div>

                  <p className="text-[11.5px] leading-snug text-slate-600">
                    {zoomed ? <strong className="text-copper">{f.zoomFinding}</strong> : f.clue}
                  </p>

                  {!fixed && (
                    <button
                      type="button"
                      onClick={() => handleApplyTool(f)}
                      className="w-full py-1.5 rounded-lg bg-white border border-slate-300 hover:border-copper hover:bg-amber-50 text-[11.5px] font-bold text-ink transition"
                    >
                      Apply: {TOOLS.find((t) => t.id === selectedTool)?.label}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Part B: Corkboard DIY Safety-Pin SOS Switch */}
        <section className="rounded-2xl border-2 border-amber-300 bg-[#D9B993]/45 p-4 md:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-ink flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-copper" />
                Part B: Corkboard Safety-Pin Switch — Tap / Hold SOS (••• ——— •••)
              </h2>
              <p className="text-xs text-slate-700">
                Short tap = dot (<code>•</code>) • Hold ≥ 0.25s = dash (<code>—</code>) • Plays a live 650 Hz Web Audio Morse tone!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMorseSeq('')}
                className="px-2.5 py-1 rounded-lg bg-white/80 border border-amber-800/20 text-[11px] font-bold text-ink"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleDemoSos}
                className="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300 text-[11px] font-bold"
              >
                Auto-Send SOS Demo
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-8 bg-[#C8A175] border-2 border-amber-900/40 rounded-2xl p-4 shadow-inner flex items-center justify-between select-none">
              <svg viewBox="0 0 360 110" className="w-full h-24">
                <line x1="12" y1="62" x2="96" y2="62" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
                <line x1="264" y1="62" x2="348" y2="62" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
                {pinClosed && (
                  <>
                    <line x1="12" y1="62" x2="96" y2="62" stroke="#FEF08A" strokeWidth="3" strokeDasharray="5 10" className="animate-current" />
                    <line x1="264" y1="62" x2="348" y2="62" stroke="#FEF08A" strokeWidth="3" strokeDasharray="5 10" className="animate-current" />
                  </>
                )}
                {/* Drawing pins */}
                <circle cx="96" cy="62" r="14" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.5" />
                <circle cx="264" cy="62" r="14" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.5" />
                {/* Pivoting safety pin */}
                <g
                  style={{
                    transformOrigin: '96px 62px',
                    transform: pinClosed ? 'rotate(0deg)' : 'rotate(-24deg)',
                    transition: 'transform 80ms ease-out',
                  }}
                >
                  <line x1="96" y1="62" x2="264" y2="62" stroke="#E2E8F0" strokeWidth="11" strokeLinecap="round" />
                  <line x1="96" y1="62" x2="264" y2="62" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
                </g>
              </svg>
            </div>

            <div className="md:col-span-4 bg-slate-900 text-white rounded-2xl p-4 flex flex-col items-center gap-2.5">
              <FilamentBulbSvg lit={pinClosed || sosUnlocked} className="w-10 h-12" />
              <div className="font-mono text-base font-extrabold tracking-widest text-bulb min-h-[24px]">
                {morseSeq.replace(/\./g, '•').replace(/-/g, '—') || '— — —'}
              </div>
              <button
                type="button"
                onPointerDown={handlePinDown}
                onPointerUp={handlePinUp}
                onPointerLeave={handlePinUp}
                className={`touch-drag-none w-full py-2.5 rounded-xl font-extrabold text-xs transition ${
                  pinClosed
                    ? 'bg-bulb text-ink scale-95'
                    : 'bg-verified text-white hover:brightness-110'
                }`}
              >
                {pinClosed ? 'BUZZING! Release to lift pin' : 'PRESS & HOLD SAFETY PIN'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </MissionShell>
  );
};
