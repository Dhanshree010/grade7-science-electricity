import React, { useState } from 'react';
import { CheckCircle2, Layers, Sparkles } from 'lucide-react';
import { MissionShell } from '../components/MissionShell';
import {
  DryCellSvg,
  FilamentBulbSvg,
  LedSvg,
  SymbolBattery,
  SymbolBulb,
  SymbolCell,
  SymbolLed,
  SymbolSwitch,
} from '../components/HardwareSvgs';
import { audioEngine } from '../engine/audioEngine';
import type { Dict } from '../data/missions';

interface Mission5Props {
  dict: Dict;
  alreadyDone: boolean;
  blinkerOpen: boolean;
  onDismissBlinker: () => void;
  onBack?: () => void;
  onReset?: () => void;
  onSolve: (note: string) => void;
  onNext: () => void;
}

const MATCH_ITEMS = [
  { id: 'cell', name: 'Electric Cell', hint: 'One long (+) thin line & one short (−) thick line' },
  { id: 'battery', name: 'Battery (2+ cells)', hint: 'Multiple cells joined in series' },
  { id: 'bulb', name: 'Incandescent Lamp', hint: 'Circle with filament loop' },
  { id: 'led', name: 'LED', hint: 'Triangle + two outward light arrows' },
];

export const Mission5Blueprint: React.FC<Mission5Props> = ({
  dict,
  alreadyDone,
  blinkerOpen,
  onDismissBlinker,
  onBack,
  onReset,
  onSolve,
  onNext,
}) => {
  const [selectedHardware, setSelectedHardware] = useState<string>('cell');
  const [matched, setMatched] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);

  // Symbol Constructor state
  const [cellLongLeft, setCellLongLeft] = useState(false); // Student toggles to make left = long (+)
  const [ledArrowsOn, setLedArrowsOn] = useState(false);

  // Blueprint Overlay Morph slider (0 = Real Hardware, 100 = NCERT Symbols)
  const [morphPct, setMorphPct] = useState(0);
  const [morphedOnce, setMorphedOnce] = useState(false);

  const matchDone = matched.length === MATCH_ITEMS.length;
  const builderDone = cellLongLeft && ledArrowsOn;
  const isComplete = alreadyDone || (matchDone && builderDone && morphedOnce);

  const handlePickSymbol = (symId: string) => {
    audioEngine.unlock();
    if (matched.includes(symId)) return;
    if (symId === selectedHardware) {
      audioEngine.play('chime');
      const nextMatched = [...matched, symId];
      setMatched(nextMatched);
      setWrongMsg(null);
      const remaining = MATCH_ITEMS.find((i) => !nextMatched.includes(i.id));
      if (remaining) setSelectedHardware(remaining.id);
      if (nextMatched.length === MATCH_ITEMS.length && builderDone && morphedOnce && !alreadyDone) {
        onSolve(dict.missions['5'].note);
      }
    } else {
      audioEngine.play('buzz');
      setWrongMsg('Not quite! Check the NCERT hint and try matching again.');
    }
  };

  return (
    <MissionShell
      missionId={5}
      dict={dict}
      isComplete={isComplete}
      blinkerOpen={blinkerOpen}
      onBack={onBack}
      onReset={onReset}
      onDismissBlinker={onDismissBlinker}
      onCompleteAndNext={onNext}
      dockContent={
        <div className="bg-white border border-gridline rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="font-extrabold uppercase tracking-wider text-slate-500">
            Blueprint Progress
          </div>
          <div className="flex items-center gap-2 font-semibold text-ink">
            <CheckCircle2 className={`w-4 h-4 ${matchDone ? 'text-verified' : 'text-slate-300'}`} />
            Match all 4 symbols ({matched.length}/4)
          </div>
          <div className="flex items-center gap-2 font-semibold text-ink">
            <CheckCircle2 className={`w-4 h-4 ${builderDone ? 'text-verified' : 'text-slate-300'}`} />
            Build Cell (+) &amp; LED Light Arrows
          </div>
          <div className="flex items-center gap-2 font-semibold text-ink">
            <CheckCircle2 className={`w-4 h-4 ${morphedOnce ? 'text-verified' : 'text-slate-300'}`} />
            Slide Blueprint Morph Overlay
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Part A: Split-screen match */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-ink">
              Part A: Match Real Hardware ↔ Standard NCERT Symbols
            </h2>
            {wrongMsg && <span className="text-xs font-bold text-fault">{wrongMsg}</span>}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Hardware column */}
            <div className="space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                1. Pick Hardware
              </div>
              {MATCH_ITEMS.map((item) => {
                const isDone = matched.includes(item.id);
                const isSel = selectedHardware === item.id && !isDone;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isDone}
                    onClick={() => {
                      audioEngine.play('click');
                      setSelectedHardware(item.id);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl border-2 flex items-center justify-between gap-3 transition ${
                      isDone
                        ? 'border-verified bg-teal-50 opacity-85'
                        : isSel
                        ? 'border-copper bg-amber-50 ring-2 ring-amber-100'
                        : 'border-gridline bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-16 flex justify-center">
                        {item.id === 'cell' && <DryCellSvg className="w-16 h-9" />}
                        {item.id === 'battery' && (
                          <div className="flex -space-x-2">
                            <DryCellSvg className="w-10 h-6" label="" />
                            <DryCellSvg className="w-10 h-6" label="" />
                          </div>
                        )}
                        {item.id === 'bulb' && <FilamentBulbSvg className="w-8 h-10" />}
                        {item.id === 'led' && <LedSvg className="w-8 h-10" />}
                      </div>
                      <span className="text-xs font-bold text-ink">{item.name}</span>
                    </div>
                    {isDone && <CheckCircle2 className="w-4 h-4 text-verified" />}
                  </button>
                );
              })}
            </div>

            {/* Graph-paper Symbols column */}
            <div className="space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-verified">
                2. Tap Matching Symbol
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {(['led', 'bulb', 'battery', 'cell'] as const).map((symId) => {
                  const isDone = matched.includes(symId);
                  return (
                    <button
                      key={symId}
                      type="button"
                      disabled={isDone}
                      onClick={() => handlePickSymbol(symId)}
                      className={`blueprint-grid rounded-xl border-2 p-3 flex flex-col items-center justify-center min-h-[104px] transition ${
                        isDone
                          ? 'border-verified bg-teal-50'
                          : 'border-gridline hover:border-copper'
                      }`}
                    >
                      {symId === 'cell' && <SymbolCell className="w-20 h-12" />}
                      {symId === 'battery' && <SymbolBattery className="w-24 h-12" />}
                      {symId === 'bulb' && <SymbolBulb className="w-20 h-12" />}
                      {symId === 'led' && <SymbolLed className="w-20 h-12" />}
                      {isDone && (
                        <span className="text-[10px] font-extrabold text-verified uppercase mt-1">
                          Matched ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Part B: Symbol Constructor */}
        <section className="grid md:grid-cols-2 gap-4">
          <div className="blueprint-grid rounded-2xl border-2 border-gridline p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-ink">
              <span>Part B1: Build Cell Symbol (+ Left)</span>
              {cellLongLeft && <CheckCircle2 className="w-4 h-4 text-verified" />}
            </div>
            <div className="flex justify-center">
              <svg viewBox="0 0 120 60" className="w-36 h-16">
                <line x1="8" y1="30" x2="48" y2="30" stroke="#1E293B" strokeWidth="3" />
                <line
                  x1="48"
                  y1={cellLongLeft ? 8 : 20}
                  x2="48"
                  y2={cellLongLeft ? 52 : 40}
                  stroke="#1E293B"
                  strokeWidth={cellLongLeft ? 3 : 6}
                />
                <line
                  x1="64"
                  y1={cellLongLeft ? 20 : 8}
                  x2="64"
                  y2={cellLongLeft ? 40 : 52}
                  stroke="#1E293B"
                  strokeWidth={cellLongLeft ? 6 : 3}
                />
                <line x1="64" y1="30" x2="112" y2="30" stroke="#1E293B" strokeWidth="3" />
                <text x="30" y="18" fill="#D97706" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
                <text x="74" y="18" fill="#1E293B" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">−</text>
              </svg>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.play('snap');
                setCellLongLeft(true);
                if (matchDone && ledArrowsOn && morphedOnce && !alreadyDone) {
                  onSolve(dict.missions['5'].note);
                }
              }}
              className={`py-2 rounded-xl text-xs font-bold border transition ${
                cellLongLeft
                  ? 'bg-teal-50 border-verified text-verified'
                  : 'bg-white border-slate-300 text-ink hover:border-copper'
              }`}
            >
              {cellLongLeft ? '✓ Long thin (+) line on left!' : 'Swap: Put Long Thin Line on (+)'}
            </button>
          </div>

          <div className="blueprint-grid rounded-2xl border-2 border-gridline p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-ink">
              <span>Part B2: Complete LED Symbol</span>
              {ledArrowsOn && <CheckCircle2 className="w-4 h-4 text-verified" />}
            </div>
            <div className="flex justify-center">
              <svg viewBox="0 0 120 60" className="w-36 h-16">
                <line x1="8" y1="34" x2="42" y2="34" stroke="#1E293B" strokeWidth="3" />
                <polygon points="42,18 42,50 74,34" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
                <line x1="74" y1="18" x2="74" y2="50" stroke="#1E293B" strokeWidth="3" />
                <line x1="74" y1="34" x2="112" y2="34" stroke="#1E293B" strokeWidth="3" />
                {ledArrowsOn && (
                  <>
                    <path d="M62 15 L74 4 M69 4 L74 4 L74 9" stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <path d="M74 20 L86 9 M81 9 L86 9 L86 14" stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                  </>
                )}
              </svg>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.play('spark');
                setLedArrowsOn(true);
                if (matchDone && cellLongLeft && morphedOnce && !alreadyDone) {
                  onSolve(dict.missions['5'].note);
                }
              }}
              className={`py-2 rounded-xl text-xs font-bold border transition inline-flex items-center justify-center gap-1.5 ${
                ledArrowsOn
                  ? 'bg-teal-50 border-verified text-verified'
                  : 'bg-white border-slate-300 text-ink hover:border-copper'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {ledArrowsOn ? '✓ Light emission arrows added!' : 'Add 2 Emitted-Light Arrows'}
            </button>
          </div>
        </section>

        {/* Part C: BlueprintOverlay Hardware <-> Symbol Morph */}
        <section className="blueprint-grid rounded-2xl border-2 border-gridline p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-ink inline-flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-verified" />
              Part C: Blueprint Overlay Morph (Drag slider to transform!)
            </span>
            <span className="font-mono text-xs font-bold text-verified">{morphPct}% Schematic</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={morphPct}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (v >= 80 && !morphedOnce) {
                setMorphedOnce(true);
                audioEngine.play('morph');
                if (matchDone && builderDone && !alreadyDone) {
                  onSolve(dict.missions['5'].note);
                }
              }
              setMorphPct(v);
            }}
            className="w-full accent-teal-600 cursor-pointer"
          />

          <div className="relative h-40 rounded-xl bg-white/80 border border-slate-200 overflow-hidden flex items-center justify-around px-6">
            {/* Real hardware layer */}
            <div
              className="absolute inset-0 flex items-center justify-around px-6 transition-opacity"
              style={{ opacity: 1 - morphPct / 100 }}
            >
              <DryCellSvg label="1.5V" className="w-24 h-12" />
              <div className="w-20 h-3 bg-amber-600 rounded-full" />
              <LedSvg lit className="w-12 h-16" />
              <div className="px-3 py-1 rounded bg-slate-800 text-white text-xs font-mono">SW: ON</div>
            </div>
            {/* NCERT schematic layer */}
            <div
              className="absolute inset-0 flex items-center justify-around px-6 transition-opacity"
              style={{ opacity: morphPct / 100 }}
            >
              <SymbolCell className="w-24 h-14" />
              <div className="w-20 h-0.5 bg-ink" />
              <SymbolLed lit className="w-24 h-14" />
              <SymbolSwitch closed className="w-20 h-14" />
            </div>
          </div>
        </section>
      </div>
    </MissionShell>
  );
};
