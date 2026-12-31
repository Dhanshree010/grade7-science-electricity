import React from 'react';
import { ArrowLeft, Award, CheckCircle2, FlaskConical, Play, RotateCcw, Swords } from 'lucide-react';
import { TopicTileArt } from './MedhaBrandSvgs';
import { DualSwitchLab } from './DualSwitchLab';
import { MISSIONS, type Dict } from '../data/missions';
import { audioEngine } from '../engine/audioEngine';

interface SimulationsHubProps {
  dict: Dict;
  completedMissions: number[];
  onBack?: () => void;
  onOpenMission: (id: number) => void;
  onOpenWrapUp: () => void;
  onOpenSandbox: () => void;
  onOpenDuel?: () => void;
  onReset: () => void;
}

const GAME_SCENARIOS: Record<number, { gameTitle: string; realWorld: string }> = {
  1: { gameTitle: 'X-Ray Torch Dissection', realWorld: 'Real world: Inspect why a household torch stopped glowing.' },
  2: { gameTitle: 'Power Pack Snap', realWorld: 'Real world: Stack dry cells (+ to −) for toys & beacons.' },
  3: { gameTitle: 'Flip the LED! Conveyor', realWorld: 'Real world: Wire LEDs the right way on an electronics bench.' },
  4: { gameTitle: 'Circuit Doctor & SOS Switch', realWorld: 'Real world: Spot hidden faults & build a DIY safety-pin switch.' },
  5: { gameTitle: 'Blueprint Translator', realWorld: 'Real world: Read simplified diagrams electricians use worldwide.' },
  6: { gameTitle: 'Glow or Stay Dark? Conveyor', realWorld: 'Real world: Test everyday items & wrap bare wires safely.' },
};

export const SimulationsHub: React.FC<SimulationsHubProps> = ({
  dict,
  completedMissions,
  onBack,
  onOpenMission,
  onOpenWrapUp,
  onOpenSandbox,
  onOpenDuel,
  onReset,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-5 md:py-7 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-copper bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
            Interactive Labs &amp; Real-World Games
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-ink mt-2">
            Simulations: Learn by Doing
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Play any of the 6 hands-on circuit games ({completedMissions.length}/6 completed) or jump into the Free Lab Sandbox.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:text-fault hover:border-rose-200 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Progress
          </button>
        </div>
      </div>

      {/* 6 Real-World Simulation Game Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {MISSIONS.map((m) => {
          const key = String(m.id) as '1' | '2' | '3' | '4' | '5' | '6';
          const info = dict.missions[key];
          const done = completedMissions.includes(m.id);
          const scenario = GAME_SCENARIOS[m.id];

          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.play('click');
                onOpenMission(m.id);
              }}
              className={`group text-left rounded-2xl border-2 bg-white p-5 flex flex-col justify-between gap-3 transition hover:shadow-lg hover:-translate-y-0.5 ${
                done ? 'border-verified bg-teal-50/30' : 'border-slate-200 hover:border-copper'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-ink">
                  0{m.id} • {m.ncertCode}
                </span>
                <span className="text-[11px] font-mono text-slate-500">{info.time}</span>
              </div>

              <div className="rounded-xl bg-gradient-to-b from-[#f4faf6] to-[#fafaf7] border border-mv-border/80 py-2 flex items-center justify-center overflow-hidden">
                <TopicTileArt id={m.id} size="lg" />
              </div>

              <div>
                <h2 className="text-base font-extrabold text-ink">{scenario.gameTitle}</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{scenario.realWorld}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                {done ? (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-verified">
                    <CheckCircle2 className="w-4 h-4" /> Completed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-copper">
                    <Play className="w-3.5 h-3.5 fill-current" /> Play Game
                  </span>
                )}
                <span className="text-xs font-bold text-slate-400 group-hover:text-ink transition">
                  Open →
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* NCERT Fig. 3.18 Dual-Switch Interactive Textbook Simulator */}
      <DualSwitchLab />

      {/* Bottom: Free Lab Sandbox, 1v1 Duel & Real-World Wrap-Up Challenges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.play('chime');
            onOpenSandbox();
          }}
          className="text-left rounded-2xl border-2 border-mv-emerald/50 bg-mv-lab hover:border-mv-forest p-5 flex items-start gap-3.5 transition hover:shadow-md"
        >
          <div className="w-11 h-11 rounded-2xl bg-mv-forest text-white flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono font-bold text-mv-forest uppercase">Open Canvas</div>
            <h3 className="text-sm font-bold text-mv-navy mt-0.5">{dict.app.sandboxTitle}</h3>
            <p className="text-xs text-mv-slate mt-1 leading-relaxed">{dict.app.sandboxDesc}</p>
          </div>
        </button>

        {onOpenDuel && (
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.play('chime');
              onOpenDuel();
            }}
            className="text-left rounded-2xl border-2 border-amber-300 bg-amber-50/70 hover:border-mv-amber p-5 flex items-start gap-3.5 transition hover:shadow-md"
          >
            <div className="w-11 h-11 rounded-2xl bg-mv-amber text-white flex items-center justify-center shrink-0">
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono font-bold text-mv-amber uppercase">1v1 Battle</div>
              <h3 className="text-sm font-bold text-mv-navy mt-0.5">Circuit Duel</h3>
              <p className="text-xs text-mv-slate mt-1 leading-relaxed">
                3-round live duel: Remote Race, Confidence Clash &amp; Sabotage!
              </p>
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.play('click');
            onOpenWrapUp();
          }}
          className="text-left rounded-2xl border-2 border-mv-border bg-white hover:border-mv-emerald p-5 flex items-start gap-3.5 transition hover:shadow-md"
        >
          <div className="w-11 h-11 rounded-2xl bg-mv-emerald text-white flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono font-bold text-mv-emerald uppercase">Assessment</div>
            <h3 className="text-sm font-bold text-mv-navy mt-0.5">{dict.app.wrapUpTitle}</h3>
            <p className="text-xs text-mv-slate mt-1 leading-relaxed">{dict.app.wrapUpDesc}</p>
          </div>
        </button>
      </div>
    </div>
  );
};
