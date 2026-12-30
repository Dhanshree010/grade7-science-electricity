import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, Zap, ShieldCheck, BookOpen } from 'lucide-react';
import {
  DryCellSvg,
  FilamentBulbSvg,
  LedSvg,
  SymbolBattery,
  SymbolBulb,
  SymbolCell,
  SymbolLed,
  SymbolSwitch,
  SymbolWire,
} from './HardwareSvgs';
import { audioEngine } from '../engine/audioEngine';
import type { TestedMaterialRow } from '../engine/progressStore';
import type { Dict } from '../data/missions';

interface ConceptsTabProps {
  dict: Dict;
  unlockedNotes: string[];
  testedMaterials: TestedMaterialRow[];
  onBack?: () => void;
  onOpenMission: (id: number) => void;
  onOpenWrapUp: () => void;
}

export const ConceptsTab: React.FC<ConceptsTabProps> = ({
  dict,
  unlockedNotes,
  testedMaterials,
  onBack,
  onOpenMission,
  onOpenWrapUp,
}) => {
  const [lampTab, setLampTab] = useState<'bulb' | 'led'>('led');
  const [switchClosed, setSwitchClosed] = useState(true);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-5 md:py-7 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-verified bg-teal-50 border border-verified/30 px-3 py-1 rounded-full">
            <BookOpen className="w-3.5 h-3.5" />
            NCERT Grade 7 • Concept Handbook
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-ink mt-2">
            Core Concepts: {dict.app.chapterLabel}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Short visual cards for every NCERT section — jump straight into the matching real-world game anytime!
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          )}
          <button
            type="button"
            onClick={onOpenWrapUp}
            className="px-4 py-2 rounded-lg bg-white border border-verified text-verified hover:bg-teal-50 text-xs font-semibold transition"
          >
            Printable Lab Card →
          </button>
        </div>
      </div>

      {/* Interactive Concept Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 3.1 Torchlight */}
        <article className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm">
          <div>
            <div className="text-[11px] font-mono font-bold text-copper">SECTION 3.1 • TORCHLIGHT</div>
            <h2 className="text-lg font-extrabold text-ink mt-1">Inside a Torchlight</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              A torch connects <strong>dry cells</strong>, a <strong>brass contact strip</strong>, a{' '}
              <strong>slide switch</strong>, and a <strong>lamp + reflector</strong> inside an insulating casing.
              Current flows only when the switch bridges the gap.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(1)}
            className="w-fit inline-flex items-center gap-1.5 text-xs font-extrabold text-verified hover:underline"
          >
            Play 01 Torchlight X-Ray <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* 3.2.1 - 3.2.2 Electric Cell & Battery */}
        <article className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm">
          <div>
            <div className="text-[11px] font-mono font-bold text-copper">SECTION 3.2.1–3.2.2 • POWER</div>
            <h2 className="text-lg font-extrabold text-ink mt-1">Electric Cell vs. Battery</h2>
            <div className="flex items-center gap-2 my-3 bg-slate-50 border border-slate-200 rounded-xl p-3 justify-center">
              <DryCellSvg label="1.5V" className="w-20 h-10" />
              <span className="font-mono font-bold text-verified text-xs">→</span>
              <DryCellSvg label="1.5V" className="w-20 h-10" />
              <span className="font-mono font-extrabold text-copper text-xs ml-2">= 3.0V</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              A single cell has a <strong>positive (+) metal cap</strong> and a <strong>negative (−) flat disc</strong>.
              Joining 2+ cells <strong>+ to −</strong> forms a <strong>battery</strong> that supplies more energy.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(2)}
            className="w-fit inline-flex items-center gap-1.5 text-xs font-extrabold text-verified hover:underline"
          >
            Play 02 Battery Snap <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* 3.2.3 - 3.2.4 Incandescent vs LED interactive switcher */}
        <article className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono font-bold text-copper">SECTION 3.2.3–3.2.4 • LIGHT</div>
                <h2 className="text-lg font-extrabold text-ink mt-0.5">Incandescent Bulb vs. LED</h2>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.play('click');
                    setLampTab('bulb');
                  }}
                  className={`px-2.5 py-1 rounded-md transition ${lampTab === 'bulb' ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
                >
                  Bulb
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.play('click');
                    setLampTab('led');
                  }}
                  className={`px-2.5 py-1 rounded-md transition ${lampTab === 'led' ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
                >
                  LED
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-4">
              {lampTab === 'bulb' ? (
                <>
                  <FilamentBulbSvg lit className="w-12 h-14 shrink-0" />
                  <p className="text-xs sm:text-sm text-slate-700">
                    Contains a glowing <strong>tungsten filament</strong>. Works in <strong>either terminal direction</strong>; if the filament breaks, it becomes a <em>fused bulb</em>.
                  </p>
                </>
              ) : (
                <>
                  <LedSvg lit className="w-12 h-14 shrink-0" />
                  <p className="text-xs sm:text-sm text-slate-700">
                    <strong>No filament!</strong> Uses less power and lets current flow <strong>only one way</strong>: longer wire = <strong>(+)</strong>, shorter wire = <strong>(−)</strong>.
                  </p>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(3)}
            className="w-fit inline-flex items-center gap-1.5 text-xs font-extrabold text-verified hover:underline"
          >
            Play 03 Flip the LED! <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* 3.2.5 - 3.2.6 Closed/Open Circuit & Switch */}
        <article className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono font-bold text-copper">SECTION 3.2.5–3.2.6 • SWITCH</div>
                <h2 className="text-lg font-extrabold text-ink mt-0.5">Open vs. Closed Circuits</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('click');
                  setSwitchClosed((v) => !v);
                }}
                className={`px-3 py-1 rounded-full text-xs font-extrabold border transition ${
                  switchClosed
                    ? 'bg-teal-50 border-verified text-verified'
                    : 'bg-slate-100 border-slate-300 text-slate-600'
                }`}
              >
                Switch: {switchClosed ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="blueprint-grid rounded-xl border border-slate-200 p-3 flex items-center justify-around">
              <SymbolSwitch closed={switchClosed} className="w-24 h-12" />
              <span className="text-xs font-bold text-ink">
                {switchClosed ? 'Closed path → Current flows (+ to −)' : 'Open path → Air gap stops current'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              A <strong>switch</strong> intentionally opens or closes a circuit (e.g., drawing pins + bent safety pin on corkboard).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(4)}
            className="w-fit inline-flex items-center gap-1.5 text-xs font-extrabold text-verified hover:underline"
          >
            Play 04 Circuit Doctor &amp; SOS Switch <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>
      </div>

      {/* 3.3 Standard NCERT Circuit Symbols Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-bold text-copper">SECTION 3.3 • CIRCUIT DIAGRAMS</div>
            <h2 className="text-lg font-extrabold text-ink">6 Standard NCERT Electrical Symbols</h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(5)}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-verified hover:underline"
          >
            Play 05 Blueprint Translator <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { name: 'Electric Cell', note: 'Long (+), short (−)', el: <SymbolCell /> },
            { name: 'Battery', note: 'Cells in series', el: <SymbolBattery /> },
            { name: 'Lamp', note: 'Filament loop', el: <SymbolBulb lit /> },
            { name: 'LED', note: 'Triangle + arrows', el: <SymbolLed lit /> },
            { name: 'Switch (ON)', note: 'Closed bridge', el: <SymbolSwitch closed /> },
            { name: 'Wire', note: 'Straight line', el: <SymbolWire /> },
          ].map((s) => (
            <div
              key={s.name}
              className="blueprint-grid rounded-xl border border-slate-200 p-3 flex flex-col items-center text-center"
            >
              {s.el}
              <div className="text-xs font-bold text-ink mt-1.5">{s.name}</div>
              <div className="text-[10.5px] text-slate-500">{s.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3.4 Conductors vs Insulators & Unlocked Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono font-bold text-copper">SECTION 3.4 • SAFETY &amp; MATERIALS</div>
              <h2 className="text-lg font-extrabold text-ink">Conductors vs. Insulators</h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenMission(6)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-verified hover:underline"
            >
              Play 06 Conductors <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-3.5 space-y-1">
              <div className="font-extrabold text-teal-900 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-verified" /> Conductors (Let Current Flow)
              </div>
              <p className="text-teal-950/80 leading-relaxed">
                Copper, aluminium, iron nails, metal coins, brass keys, and <strong>graphite pencil lead</strong>. Used inside wires!
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <div className="font-extrabold text-ink flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-copper" /> Insulators (Block Current)
              </div>
              <p className="text-slate-600 leading-relaxed">
                Rubber, plastic coating, dry wood, glass, and air. Keep us safe from shocks and short circuits!
              </p>
            </div>
          </div>
          {testedMaterials.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {testedMaterials.map((r) => (
                <span
                  key={r.id}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                    r.classification === 'Conductor'
                      ? 'bg-teal-50 border-teal-200 text-verified'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  {r.name}: {r.classification}
                </span>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-copper" />
            Your Unlocked Takeaways ({unlockedNotes.length}/6)
          </h2>
          {unlockedNotes.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4">
              Play simulations to automatically pin each discovered NCERT rule here!
            </p>
          ) : (
            <ul className="space-y-2">
              {unlockedNotes.map((n, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-teal-950 bg-teal-50 border border-teal-200 rounded-xl p-2.5">
                  <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
