import React, { useMemo, useState } from 'react';
import { RotateCw, CheckCircle2, Sparkles, AlertTriangle } from 'lucide-react';
import { MissionShell } from '../components/MissionShell';
import { DryCellSvg, FilamentBulbSvg, LedSvg } from '../components/HardwareSvgs';
import { solveCircuit } from '../engine/solveCircuit';
import { audioEngine } from '../engine/audioEngine';
import type { Dict } from '../data/missions';

interface Mission3Props {
  dict: Dict;
  alreadyDone: boolean;
  blinkerOpen: boolean;
  onDismissBlinker: () => void;
  onBack?: () => void;
  onReset?: () => void;
  onSolve: (note: string) => void;
  onNext: () => void;
}

export const Mission3FlipLed: React.FC<Mission3Props> = ({
  dict,
  alreadyDone,
  blinkerOpen,
  onDismissBlinker,
  onBack,
  onReset,
  onSolve,
  onNext,
}) => {
  const [bulbFlipped, setBulbFlipped] = useState(false);
  const [ledFlipped, setLedFlipped] = useState(true); // Start reversed so student discovers polarity!
  const [testedBulb, setTestedBulb] = useState(false);
  const [testedLedForward, setTestedLedForward] = useState(false);

  // Flip the LED! mini-game conveyor rounds
  const [combo, setCombo] = useState(0);
  const [round, setRound] = useState(0);
  const [socketFlipped, setSocketFlipped] = useState(false);
  const [gameDone, setGameDone] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const ROUNDS = [
    { kind: 'led' as const, batteryLeft: 'pos' as const, label: 'Green LED' },
    { kind: 'bulb' as const, batteryLeft: 'neg' as const, label: 'Filament Bulb' },
    { kind: 'led' as const, batteryLeft: 'neg' as const, label: 'Amber LED' },
    { kind: 'led' as const, batteryLeft: 'pos' as const, label: 'Red LED' },
  ];

  // Live breadboard solver for the LED (top-left pad has + on left, - on right)
  const ledSolve = useMemo(() => {
    const nodes = [
      { id: 'c1', kind: 'cell' as const, voltage: 3.0 },
      { id: 'led1', kind: 'led' as const },
    ];
    const leftPin = ledFlipped ? 'cathode' : 'anode';
    const rightPin = ledFlipped ? 'anode' : 'cathode';
    const edges = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'led1', pinId: leftPin } },
      { id: 'e2', from: { nodeId: 'led1', pinId: rightPin }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    return solveCircuit(nodes, edges);
  }, [ledFlipped]);

  const bulbSolve = useMemo(() => {
    const nodes = [
      { id: 'c1', kind: 'cell' as const, voltage: 3.0 },
      { id: 'b1', kind: 'bulb' as const },
    ];
    const leftPin = bulbFlipped ? 'b' : 'a';
    const rightPin = bulbFlipped ? 'a' : 'b';
    const edges = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'b1', pinId: leftPin } },
      { id: 'e2', from: { nodeId: 'b1', pinId: rightPin }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    return solveCircuit(nodes, edges);
  }, [bulbFlipped]);

  const isComplete = alreadyDone || (testedBulb && testedLedForward && gameDone);

  const handleFlipBulb = () => {
    audioEngine.unlock();
    setBulbFlipped((v) => !v);
    setTestedBulb(true);
    audioEngine.play('click');
  };

  const handleFlipLed = () => {
    audioEngine.unlock();
    const nextFlipped = !ledFlipped;
    setLedFlipped(nextFlipped);
    if (!nextFlipped) {
      setTestedLedForward(true);
      audioEngine.play('chime');
    } else {
      audioEngine.play('buzz');
    }
  };

  const currentRound = ROUNDS[round];

  const handleInsertRound = () => {
    audioEngine.unlock();
    if (currentRound.kind === 'bulb') {
      audioEngine.play('spark');
      setCombo((c) => c + 1);
      setFeedback('Bulb glows either way! Nice!');
    } else {
      const anodeOnLeft = !socketFlipped;
      const needAnodeLeft = currentRound.batteryLeft === 'pos';
      if (anodeOnLeft === needAnodeLeft) {
        audioEngine.play('chime');
        setCombo((c) => c + 1);
        setFeedback('LED lit! Longer (+) wire matched + terminal!');
      } else {
        audioEngine.play('buzz');
        setCombo(0);
        setFeedback('Reversed LED! Tap FLIP so the longer (+) wire matches +.');
        return;
      }
    }

    if (round + 1 >= ROUNDS.length) {
      setGameDone(true);
      audioEngine.play('success');
      if (testedBulb && testedLedForward) {
        onSolve(dict.missions['3'].note);
      }
    } else {
      setRound((r) => r + 1);
      setSocketFlipped(true);
    }
  };

  // Trigger solve if user completes conveyor first and then tests both pads
  if (!alreadyDone && testedBulb && testedLedForward && gameDone) {
    // Called inside effects/handlers below cleanly
  }

  const checkCompleteAndSave = (b: boolean, l: boolean, g: boolean) => {
    if (b && l && g && !alreadyDone) {
      onSolve(dict.missions['3'].note);
    }
  };

  return (
    <MissionShell
      missionId={3}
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
            Mission Checklist
          </div>
          <label className="flex items-center gap-2 text-ink font-semibold">
            <CheckCircle2 className={`w-4 h-4 ${testedBulb ? 'text-verified' : 'text-slate-300'}`} />
            Flip the Filament Bulb (glows both ways)
          </label>
          <label className="flex items-center gap-2 text-ink font-semibold">
            <CheckCircle2 className={`w-4 h-4 ${testedLedForward ? 'text-verified' : 'text-slate-300'}`} />
            Flip the LED so it lights up
          </label>
          <label className="flex items-center gap-2 text-ink font-semibold">
            <CheckCircle2 className={`w-4 h-4 ${gameDone ? 'text-verified' : 'text-slate-300'}`} />
            Finish "Flip the LED!" 4-round conveyor
          </label>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Side-by-side comparison breadboard */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Incandescent Bulb Pad */}
          <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/50 p-4 flex flex-col items-center justify-between gap-3">
            <div className="w-full flex items-center justify-between text-xs font-bold">
              <span className="text-amber-900">1. Incandescent Bulb</span>
              <span className="font-mono text-verified">GLOWS EITHER WAY</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono font-extrabold text-copper text-lg">+</span>
              <FilamentBulbSvg lit={bulbSolve.status === 'CLOSED_LOOP'} className="w-20 h-24" />
              <span className="font-mono font-extrabold text-ink text-lg">−</span>
            </div>
            <button
              type="button"
              onClick={() => {
                handleFlipBulb();
                checkCompleteAndSave(true, testedLedForward, gameDone);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-xs font-bold text-ink transition"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Flip Bulb ({bulbFlipped ? '180°' : '0°'})
            </button>
          </div>

          {/* LED Pad */}
          <div
            className={`rounded-2xl border-2 p-4 flex flex-col items-center justify-between gap-3 transition ${
              ledSolve.status === 'CLOSED_LOOP'
                ? 'border-emerald-300 bg-emerald-50/70'
                : 'border-rose-200 bg-rose-50/40'
            }`}
          >
            <div className="w-full flex items-center justify-between text-xs font-bold">
              <span className="text-ink">2. LED (Light Emitting Diode)</span>
              <span
                className={`font-mono ${
                  ledSolve.status === 'CLOSED_LOOP' ? 'text-emerald-700' : 'text-fault'
                }`}
              >
                {ledSolve.status === 'CLOSED_LOOP' ? 'FORWARD ✓' : 'REVERSED ✗'}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono font-extrabold text-copper text-lg">+</span>
              <LedSvg lit={ledSolve.status === 'CLOSED_LOOP'} flipped={ledFlipped} className="w-20 h-24" />
              <span className="font-mono font-extrabold text-ink text-lg">−</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextForward = ledFlipped;
                handleFlipLed();
                checkCompleteAndSave(testedBulb, testedLedForward || nextForward, gameDone);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-verified text-white hover:brightness-105 text-xs font-bold transition shadow-sm"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Flip LED Legs ({ledFlipped ? 'Reversed' : 'Long + Left'})
            </button>
          </div>
        </div>

        {/* Mini-Game: Flip the LED! Conveyor */}
        <div className="rounded-2xl border-2 border-gridline bg-slate-50 p-4 md:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-ink flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-copper" />
                Flip the LED! Conveyor ({gameDone ? '4/4' : `${round + 1}/4`})
              </h3>
              <p className="text-xs text-slate-500">Match polarity before dropping each part into the socket!</p>
            </div>
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
              Combo: {combo}x
            </span>
          </div>

          {!gameDone ? (
            <div className="bg-white border border-gridline rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-extrabold px-2 py-1 rounded bg-amber-100 text-copper">
                  {currentRound.batteryLeft === 'pos' ? '+ LEFT' : '− LEFT'}
                </span>
                <DryCellSvg label="3V" className="w-20 h-10" />
                <span className="font-mono text-sm font-extrabold px-2 py-1 rounded bg-slate-100 text-ink">
                  {currentRound.batteryLeft === 'pos' ? '− RIGHT' : '+ RIGHT'}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                {currentRound.kind === 'bulb' ? (
                  <FilamentBulbSvg className="w-12 h-14" />
                ) : (
                  <LedSvg
                    flipped={socketFlipped}
                    color={currentRound.label.includes('Amber') ? 'amber' : currentRound.label.includes('Red') ? 'red' : 'green'}
                    className="w-12 h-14"
                  />
                )}
                <span className="text-[11px] font-bold text-slate-600">{currentRound.label}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.play('click');
                    setSocketFlipped((v) => !v);
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-ink inline-flex items-center gap-1"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  Flip
                </button>
                <button
                  type="button"
                  onClick={handleInsertRound}
                  className="px-4 py-2 rounded-lg bg-verified text-white text-xs font-extrabold hover:brightness-105"
                >
                  Drop In!
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-teal-50 border border-verified rounded-xl p-4 text-sm font-bold text-verified flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              All 4 conveyor bulbs &amp; LEDs lit up perfectly!
            </div>
          )}

          {feedback && (
            <div
              className={`text-xs font-semibold flex items-center gap-1.5 ${
                feedback.includes('Reversed') ? 'text-fault' : 'text-verified'
              }`}
            >
              {feedback.includes('Reversed') ? (
                <AlertTriangle className="w-3.5 h-3.5" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              {feedback}
            </div>
          )}
        </div>
      </div>
    </MissionShell>
  );
};
