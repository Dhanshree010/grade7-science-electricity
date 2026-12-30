import React, { useMemo, useState } from 'react';
import { CheckCircle2, ShieldCheck, AlertTriangle, Sparkles } from 'lucide-react';
import { MissionShell } from '../components/MissionShell';
import { DryCellSvg, FilamentBulbSvg } from '../components/HardwareSvgs';
import { solveCircuit } from '../engine/solveCircuit';
import { audioEngine } from '../engine/audioEngine';
import { CONDUCTION_MATERIALS, type ConductionMaterial, type Dict } from '../data/missions';
import type { TestedMaterialRow } from '../engine/progressStore';

interface Mission6Props {
  dict: Dict;
  alreadyDone: boolean;
  blinkerOpen: boolean;
  onDismissBlinker: () => void;
  onBack?: () => void;
  onReset?: () => void;
  testedMaterials: TestedMaterialRow[];
  onRecordMaterial: (row: TestedMaterialRow) => void;
  onSolve: (note: string) => void;
  onNext: () => void;
}

export const Mission6Conductors: React.FC<Mission6Props> = ({
  dict,
  alreadyDone,
  blinkerOpen,
  onDismissBlinker,
  onBack,
  onReset,
  testedMaterials,
  onRecordMaterial,
  onSolve,
  onNext,
}) => {
  const [prediction, setPrediction] = useState<'glow' | 'dark' | null>(null);
  const [activeMat, setActiveMat] = useState<ConductionMaterial | null>(null);
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [rescueFixed, setRescueFixed] = useState(false);

  const testedIds = testedMaterials.map((r) => r.id);
  const minTested = testedMaterials.length >= 6;

  const circuitRes = useMemo(() => {
    if (!activeMat) return null;
    const nodes = [
      { id: 'c1', kind: 'cell' as const, voltage: 3 },
      { id: 'm1', kind: 'material' as const, conductive: activeMat.conductive, label: activeMat.name },
      { id: 'b1', kind: 'bulb' as const },
    ];
    const edges = [
      { id: 'e1', from: { nodeId: 'c1', pinId: 'pos' }, to: { nodeId: 'm1', pinId: 'a' } },
      { id: 'e2', from: { nodeId: 'm1', pinId: 'b' }, to: { nodeId: 'b1', pinId: 'a' } },
      { id: 'e3', from: { nodeId: 'b1', pinId: 'b' }, to: { nodeId: 'c1', pinId: 'neg' } },
    ];
    return solveCircuit(nodes, edges);
  }, [activeMat]);

  const isGlowing = circuitRes?.status === 'CLOSED_LOOP';
  const isComplete = alreadyDone || (minTested && rescueFixed);

  const handleDropMaterial = (mat: ConductionMaterial) => {
    audioEngine.unlock();
    if (!prediction) {
      audioEngine.play('buzz');
      setLastFeedback({ ok: false, text: 'Flip your Predict Toggle (Glow / Dark) first!' });
      return;
    }

    setActiveMat(mat);
    const actual: 'glow' | 'dark' = mat.conductive ? 'glow' : 'dark';
    const predictedCorrect = prediction === actual;
    audioEngine.play(predictedCorrect ? 'spark' : 'thud');

    setLastFeedback({
      ok: predictedCorrect,
      text: `${predictedCorrect ? 'Great prediction! ' : 'Surprise result! '}${mat.name}: ${mat.fact}`,
    });

    onRecordMaterial({
      id: mat.id,
      name: mat.name,
      predicted: prediction,
      actual,
      classification: mat.conductive ? 'Conductor' : 'Insulator',
    });
    setPrediction(null);

    if (testedMaterials.length + (testedIds.includes(mat.id) ? 0 : 1) >= 6 && rescueFixed && !alreadyDone) {
      onSolve(dict.missions['6'].note);
    }
  };

  const handleRescuePick = (sleeve: 'rubber' | 'copper' | 'foil') => {
    audioEngine.unlock();
    if (sleeve === 'rubber') {
      audioEngine.play('success');
      setRescueFixed(true);
      setLastFeedback({ ok: true, text: 'Safe! Rubber tape insulates the bare joint and prevents shocks.' });
      if (minTested && !alreadyDone) {
        onSolve(dict.missions['6'].note);
      }
    } else {
      audioEngine.play('shortCircuit');
      setLastFeedback({
        ok: false,
        text: 'Danger! Metals conduct electricity—wrapping a bare wire with metal won’t protect your hand!',
      });
    }
  };

  return (
    <MissionShell
      missionId={6}
      dict={dict}
      isComplete={isComplete}
      blinkerOpen={blinkerOpen}
      onBack={onBack}
      onReset={onReset}
      onDismissBlinker={onDismissBlinker}
      onCompleteAndNext={onNext}
      nextLabel="Go to Wrap-Up & Lab Card"
      dockContent={
        <div className="bg-white border border-gridline rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="font-extrabold uppercase tracking-wider text-slate-500">
            Lab Checklist
          </div>
          <div className="flex items-center gap-2 font-semibold text-ink">
            <CheckCircle2 className={`w-4 h-4 ${minTested ? 'text-verified' : 'text-slate-300'}`} />
            Test at least 6 items ({testedMaterials.length}/10)
          </div>
          <div className="flex items-center gap-2 font-semibold text-ink">
            <CheckCircle2 className={`w-4 h-4 ${rescueFixed ? 'text-verified' : 'text-slate-300'}`} />
            Insulation Rescue (wrap bare wire)
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Live Conduction Tester Circuit */}
        <div className="blueprint-grid rounded-2xl border-2 border-gridline p-4 md:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-ink">
                Glow or Stay Dark? Conduction Tester
              </h2>
              <p className="text-xs text-slate-500">Step 1: Predict Glow/Dark • Step 2: Drop any everyday item below!</p>
            </div>

            {/* Predict Toggle */}
            <div className="inline-flex rounded-xl bg-white border border-slate-300 p-1 gap-1">
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('click');
                  setPrediction('glow');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                  prediction === 'glow'
                    ? 'bg-bulb text-ink shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Predict: GLOW
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('click');
                  setPrediction('dark');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                  prediction === 'dark'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Predict: DARK
              </button>
            </div>
          </div>

          {/* Visual Tester Loop */}
          <div className="bg-white/90 rounded-2xl border border-gridline p-4 flex flex-col sm:flex-row items-center justify-around gap-4">
            <DryCellSvg label="3.0V" className="w-24 h-12" />

            <div className="flex items-center gap-2">
              <span className="w-8 h-1 bg-copper rounded" />
              <div
                className={`min-w-[164px] h-14 px-4 rounded-xl border-2 border-dashed flex items-center justify-center text-xs font-extrabold transition ${
                  activeMat
                    ? activeMat.conductive
                      ? 'border-verified bg-teal-50 text-verified'
                      : 'border-slate-400 bg-slate-100 text-slate-700'
                    : 'border-copper bg-amber-50/70 text-amber-800'
                }`}
              >
                {activeMat ? (
                  <span className="flex items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-ink/30"
                      style={{ backgroundColor: activeMat.color }}
                    />
                    {activeMat.name}
                  </span>
                ) : (
                  'TEST GAP (DROP ITEM)'
                )}
              </div>
              <span className="w-8 h-1 bg-copper rounded" />
            </div>

            <FilamentBulbSvg lit={isGlowing} className="w-14 h-16" />
          </div>

          {lastFeedback && (
            <div
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-2 border ${
                lastFeedback.ok
                  ? 'bg-teal-50 border-verified text-teal-900'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              {lastFeedback.ok ? (
                <Sparkles className="w-4 h-4 text-verified shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-copper shrink-0" />
              )}
              <span>{lastFeedback.text}</span>
            </div>
          )}

          {/* Everyday Materials Conveyor Shelf */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {CONDUCTION_MATERIALS.map((mat) => {
              const tested = testedIds.includes(mat.id);
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => handleDropMaterial(mat)}
                  className={`rounded-xl border-2 p-2.5 text-left transition flex flex-col justify-between gap-1 ${
                    tested
                      ? mat.conductive
                        ? 'border-verified bg-teal-50/70'
                        : 'border-slate-300 bg-slate-100'
                      : 'border-gridline bg-white hover:border-copper'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-4 h-4 rounded-full border border-ink/20"
                      style={{ backgroundColor: mat.color }}
                    />
                    {tested && (
                      <span className="text-[10px] font-mono font-bold text-slate-600">
                        {mat.conductive ? 'COND' : 'INS'}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-ink leading-tight">
                    {mat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bonus: Insulation Rescue */}
        <section
          className={`rounded-2xl border-2 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${
            rescueFixed ? 'border-verified bg-teal-50' : 'border-rose-200 bg-rose-50/60'
          }`}
        >
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-ink flex items-center gap-1.5">
              <ShieldCheck className={`w-4 h-4 ${rescueFixed ? 'text-verified' : 'text-fault'}`} />
              Insulation Rescue: Bare Wire Joint Exposed!
            </h3>
            <p className="text-xs text-slate-700">
              {rescueFixed
                ? 'Insulating rubber sleeve wrapped safely! Current stays inside the copper wire.'
                : 'Choose the safe sleeve to wrap the bare copper joint before restoring power:'}
            </p>
          </div>

          {!rescueFixed && (
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleRescuePick('copper')}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-ink hover:border-fault"
              >
                Copper Foil
              </button>
              <button
                type="button"
                onClick={() => handleRescuePick('foil')}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-ink hover:border-fault"
              >
                Aluminium Strip
              </button>
              <button
                type="button"
                onClick={() => handleRescuePick('rubber')}
                className="px-3 py-1.5 rounded-lg bg-verified text-white text-xs font-extrabold hover:brightness-105"
              >
                Rubber Insulating Tape
              </button>
            </div>
          )}
        </section>
      </div>
    </MissionShell>
  );
};
