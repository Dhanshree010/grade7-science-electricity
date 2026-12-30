import React, { useMemo, useState } from 'react';
import { RotateCw, Zap, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { MissionShell } from '../components/MissionShell';
import { FilamentBulbSvg } from '../components/HardwareSvgs';
import { solveCircuit, type CircuitEdge, type CircuitNode } from '../engine/solveCircuit';
import { audioEngine } from '../engine/audioEngine';
import type { Dict } from '../data/missions';

interface Mission2Props {
  dict: Dict;
  alreadyDone: boolean;
  blinkerOpen: boolean;
  onDismissBlinker: () => void;
  onBack?: () => void;
  onReset?: () => void;
  onSolve: (note: string) => void;
  onNext: () => void;
}

interface PackChallenge {
  id: number;
  device: string;
  targetSlots: number;
  targetVoltage: number;
}

const CHALLENGES: PackChallenge[] = [
  { id: 0, device: 'Torchlight (2 cells)', targetSlots: 2, targetVoltage: 3.0 },
  { id: 1, device: 'Storage Shed Beacon (3 cells)', targetSlots: 3, targetVoltage: 4.5 },
];

export const Mission2PowerPack: React.FC<Mission2Props> = ({
  dict,
  alreadyDone,
  blinkerOpen,
  onDismissBlinker,
  onBack,
  onReset,
  onSolve,
  onNext,
}) => {
  const [stageIdx, setStageIdx] = useState(0);
  // Each slot stores orientation: 'normal' (- left, + right) or 'reversed' (+ left, - right)
  const [slots, setSlots] = useState<Array<'normal' | 'reversed'>>(['normal', 'reversed']);
  const [rattleSlot, setRattleSlot] = useState<number | null>(null);
  const [passedStages, setPassedStages] = useState<number[]>([]);

  const stage = CHALLENGES[stageIdx];

  const handleStageSwitch = (idx: number) => {
    setStageIdx(idx);
    const count = CHALLENGES[idx].targetSlots;
    // Start with one flipped cell so the student discovers polarity bounce
    setSlots(Array.from({ length: count }, (_, i) => (i === 1 ? 'reversed' : 'normal')));
    audioEngine.play('click');
  };

  const solverResult = useMemo(() => {
    const nodes: CircuitNode[] = slots.map((_, i) => ({
      id: `c${i}`,
      kind: 'cell',
      voltage: 1.5,
    }));
    nodes.push({ id: 'load', kind: 'bulb' });

    const edges: CircuitEdge[] = [];
    // Chain cells left-to-right physically: slot[i].right connects to slot[i+1].left
    for (let i = 0; i < slots.length - 1; i++) {
      const leftRightPin = slots[i] === 'normal' ? 'pos' : 'neg';
      const rightLeftPin = slots[i + 1] === 'normal' ? 'neg' : 'pos';
      edges.push({
        id: `link-${i}`,
        from: { nodeId: `c${i}`, pinId: leftRightPin },
        to: { nodeId: `c${i + 1}`, pinId: rightLeftPin },
      });
    }
    // Loop ends through bulb
    const firstLeftPin = slots[0] === 'normal' ? 'neg' : 'pos';
    const lastRightPin = slots[slots.length - 1] === 'normal' ? 'pos' : 'neg';
    edges.push({ id: 'e-end-a', from: { nodeId: `c${slots.length - 1}`, pinId: lastRightPin }, to: { nodeId: 'load', pinId: 'a' } });
    edges.push({ id: 'e-end-b', from: { nodeId: 'load', pinId: 'b' }, to: { nodeId: `c0`, pinId: firstLeftPin } });

    return solveCircuit(nodes, edges);
  }, [slots]);

  const flipSlot = (idx: number) => {
    audioEngine.unlock();
    const nextSlots = slots.map((s, i) => (i === idx ? (s === 'normal' ? 'reversed' : 'normal') : s));
    setSlots(nextSlots);

    // Check if adjacent polarity clashes (+ to + or - to -)
    let conflict = false;
    for (let i = 0; i < nextSlots.length - 1; i++) {
      if (nextSlots[i] !== nextSlots[i + 1]) conflict = true;
    }

    if (conflict) {
      audioEngine.play('buzz');
      setRattleSlot(idx);
      setTimeout(() => setRattleSlot(null), 460);
    } else {
      audioEngine.play('chime');
      const nextPassed = passedStages.includes(stage.id) ? passedStages : [...passedStages, stage.id];
      setPassedStages(nextPassed);
      if (nextPassed.length === CHALLENGES.length) {
        onSolve(dict.missions['2'].note);
      }
    }
  };

  const isStageValid =
    slots.every((s) => s === slots[0]) && solverResult.status === 'CLOSED_LOOP';
  const isComplete = alreadyDone || passedStages.length === CHALLENGES.length;

  return (
    <MissionShell
      missionId={2}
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
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Select Battery Pack
            </div>
            {CHALLENGES.map((c, idx) => {
              const done = passedStages.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleStageSwitch(idx)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border-2 text-xs font-bold flex items-center justify-between transition ${
                    stageIdx === idx
                      ? 'border-copper bg-amber-50 text-ink'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white'
                  }`}
                >
                  <span>{c.device}</span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    {c.targetVoltage.toFixed(1)}V
                    {done && <CheckCircle2 className="w-4 h-4 text-verified" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-slate-50 border border-gridline rounded-2xl p-4 text-xs text-slate-600 leading-relaxed">
            <strong className="text-ink block mb-1">Polarity Tip:</strong>
            Tap any cell inside the holder to rotate it 180°. Make sure every{' '}
            <span className="font-mono font-bold text-copper">(+)</span> metal cap touches a{' '}
            <span className="font-mono font-bold text-ink">(−)</span> flat metal disc!
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Voltage bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-gridline rounded-xl px-4 py-3">
          <div>
            <div className="text-xs font-bold text-slate-500">{stage.device}</div>
            <div className="text-sm font-extrabold text-ink flex items-center gap-2 mt-0.5">
              <Zap className={`w-4 h-4 ${isStageValid ? 'text-copper' : 'text-slate-400'}`} />
              Output:{' '}
              <span className="font-mono">
                {isStageValid ? `${solverResult.totalVoltage.toFixed(1)} V` : '0.0 V (Polarity Clash!)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-36 h-3.5 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
              <div
                className={`h-full transition-all duration-300 ${
                  isStageValid ? 'bg-gradient-to-r from-amber-500 to-yellow-400' : 'bg-rose-400'
                }`}
                style={{ width: isStageValid ? '100%' : '20%' }}
              />
            </div>
            <FilamentBulbSvg lit={isStageValid} className="w-11 h-12" />
          </div>
        </div>

        {/* Battery Holder Track */}
        <div className="blueprint-grid rounded-2xl border-2 border-gridline p-5 md:p-8 flex flex-col items-center justify-center gap-6 min-h-[260px]">
          <div className="flex flex-wrap items-center justify-center gap-2 bg-slate-800 p-4 rounded-2xl border-4 border-slate-600 shadow-lg">
            {slots.map((orient, idx) => {
              const leftSign = orient === 'normal' ? '−' : '+';
              const rightSign = orient === 'normal' ? '+' : '−';
              const clashRight =
                idx < slots.length - 1 &&
                (orient === 'normal' ? '+' : '−') === (slots[idx + 1] === 'normal' ? '−' : '+');

              return (
                <React.Fragment key={idx}>
                  <button
                    type="button"
                    onClick={() => flipSlot(idx)}
                    className={`group relative flex items-center transition transform hover:-translate-y-0.5 ${
                      rattleSlot === idx ? 'animate-rattle' : ''
                    }`}
                    title="Tap to flip cell polarity"
                  >
                    {/* Left cap/disc */}
                    <div
                      className={`w-3.5 h-10 rounded-l-md border-2 border-ink ${
                        leftSign === '+' ? 'bg-slate-300 h-7' : 'bg-slate-900'
                      }`}
                    />
                    {/* Cell body */}
                    <div className="w-36 sm:w-40 h-20 bg-amber-400 border-y-2 border-ink flex items-center justify-between px-3 relative overflow-hidden">
                      <div
                        className={`absolute inset-y-0 ${
                          orient === 'normal' ? 'left-0' : 'right-0'
                        } w-10 bg-ink flex items-center justify-center text-white font-mono font-extrabold text-xl`}
                      >
                        −
                      </div>
                      <span
                        className={`font-mono font-extrabold text-xl z-10 ${
                          orient === 'normal' ? 'ml-auto text-ink' : 'mr-auto text-ink'
                        }`}
                      >
                        +
                      </span>
                      <span className="absolute inset-x-0 top-1.5 text-center font-mono text-[10px] font-bold text-amber-950">
                        1.5V • TAP TO FLIP
                      </span>
                      <RotateCw className="w-3.5 h-3.5 text-amber-950/70 absolute bottom-1.5 left-1/2 -translate-x-1/2 group-hover:rotate-90 transition" />
                    </div>
                    {/* Right cap/disc */}
                    <div
                      className={`w-3.5 h-10 rounded-r-md border-2 border-ink ${
                        rightSign === '+' ? 'bg-slate-300 h-7' : 'bg-slate-900'
                      }`}
                    />
                  </button>

                  {/* Junction indicator between cells */}
                  {idx < slots.length - 1 && (
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold border-2 ${
                        clashRight
                          ? 'bg-rose-500 border-white text-white'
                          : 'bg-teal-500 border-white text-white'
                      }`}
                    >
                      {clashRight ? '!' : '✓'}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Feedback Message */}
          {isStageValid ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-50 border border-verified text-verified text-sm font-bold">
              <CheckCircle2 className="w-4 h-4" />
              All cells joined + to − ! Power pack supplies {solverResult.totalVoltage.toFixed(1)}V.
              {stageIdx < CHALLENGES.length - 1 && !passedStages.includes(CHALLENGES[1].id) && (
                <button
                  type="button"
                  onClick={() => handleStageSwitch(stageIdx + 1)}
                  className="ml-2 px-2.5 py-1 rounded-lg bg-verified text-white text-xs font-extrabold"
                >
                  Try 3-Cell Beacon →
                </button>
              )}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 border border-fault text-fault text-sm font-bold">
              <AlertTriangle className="w-4 h-4" />
              Same poles touch (+ to + or − to −)! Tap a cell to flip its polarity.
            </div>
          )}
        </div>
      </div>
    </MissionShell>
  );
};
