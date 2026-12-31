import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Zap,
  ShieldCheck,
  BookOpen,
  BatteryCharging,
  Sparkles,
} from 'lucide-react';
import {
  DryCellSvg,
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

// Exact Table 3.1 from NCERT Grade 7 Curiosity p.29 (Only S.No. 1 & 6 glow!)
const TABLE_3_1 = [
  { no: 1, title: 'Both terminals wired', desc: 'Top (+) to tip, bottom (−) to case', glows: true },
  { no: 2, title: 'Bottom wire missing', desc: 'Only top (+) wire connected', glows: false },
  { no: 3, title: 'Top wire missing', desc: 'Only bottom (−) wire connected', glows: false },
  { no: 4, title: 'Both to bottom (−)', desc: 'Same terminal bypassed filament', glows: false },
  { no: 5, title: 'Both to top (+)', desc: 'No return path to (−)', glows: false },
  { no: 6, title: 'Reversed terminals', desc: 'Top (+) to case, bottom (−) to tip', glows: true },
];

export const ConceptsTab: React.FC<ConceptsTabProps> = ({
  dict,
  unlockedNotes,
  testedMaterials,
  onBack,
  onOpenMission,
  onOpenWrapUp,
}) => {
  const [lampTab, setLampTab] = useState<'bulb' | 'led'>('bulb');
  const [switchClosed, setSwitchClosed] = useState(true);
  const [tested31, setTested31] = useState<Record<number, boolean>>({});

  return (
    <div className="animate-page-enter max-w-6xl mx-auto px-3 sm:px-5 py-5 md:py-7 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-mv-forest bg-mv-lab border border-mv-border px-3 py-1 rounded-full">
            <BookOpen className="w-3.5 h-3.5" />
            NCERT Grade 7 (Curiosity) · Chapter 3 Handbook
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-mv-navy mt-2">
            Concepts: {dict.app.chapterLabel}
          </h1>
          <p className="text-sm text-mv-slate mt-1">
            Aligned page-by-page to NCERT Chapter 3 (pp. 23–40), including Table 3.1, Table 3.2, anatomy &amp; Dive Deeper boxes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mv-pill-glass inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          )}
          <button
            type="button"
            onClick={onOpenWrapUp}
            className="mv-pill-active px-4 py-2 rounded-full text-xs font-bold"
          >
            Printable Lab Card →
          </button>
        </div>
      </div>

      {/* Section 3.1 & 3.2.1-3.2.2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <article className="bg-white border border-mv-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs">
          <div>
            <div className="text-[11px] font-mono font-bold text-mv-amber">SECTION 3.1 · PAGE 24</div>
            <h2 className="text-lg font-bold text-mv-navy mt-1">A Torchlight</h2>
            <p className="text-sm text-mv-slate mt-1.5 leading-relaxed">
              Inside a torchlight you find <strong>two or more electric cells</strong>, a <strong>brass contact strip</strong>, a <strong>slide switch</strong>, a <strong>lamp</strong>, and a <strong>reflector</strong>. Sliding the switch closes the gap so current lights the lamp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(1)}
            className="w-fit inline-flex items-center gap-1.5 text-xs font-bold text-mv-forest hover:underline"
          >
            Try Activity 3.1: X-Ray Torch <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        <article className="bg-white border border-mv-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs">
          <div className="space-y-2.5">
            <div className="text-[11px] font-mono font-bold text-mv-amber">SECTIONS 3.2.1 – 3.2.2 · PAGES 25–26</div>
            <h2 className="text-lg font-bold text-mv-navy">Electric Cell vs. Battery</h2>
            <div className="flex items-center gap-2 bg-mv-mist border border-mv-border rounded-xl p-2.5 justify-center">
              <DryCellSvg label="1.5V" className="w-20 h-10" />
              <span className="font-mono font-bold text-mv-forest text-xs">+ → −</span>
              <DryCellSvg label="1.5V" className="w-20 h-10" />
              <span className="font-mono font-bold text-mv-amber text-xs ml-1">= 3.0V</span>
            </div>
            <p className="text-xs sm:text-sm text-mv-slate leading-relaxed">
              Protruding <strong>metal cap = (+)</strong>, flat <strong>metal disc = (−)</strong>. Joining 2+ cells <strong>+ to −</strong> forms a <strong>battery</strong> for more energy or longer time.
            </p>
            <div className="text-[11.5px] bg-amber-50 border border-amber-200 text-amber-950 rounded-lg px-3 py-1.5">
              <strong>Fascinating Fact:</strong> We even call a single mobile-phone cell a “battery”!
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(2)}
            className="w-fit inline-flex items-center gap-1.5 text-xs font-bold text-mv-forest hover:underline"
          >
            Try Activity 3.3: Power Pack Snap <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>
      </div>

      {/* Section 3.2.3: Incandescent Anatomy (Fig. 3.4a) vs LED (Fig. 3.6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <article className="lg:col-span-7 bg-white border border-mv-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono font-bold text-mv-amber">SECTION 3.2.3 · PAGES 26–27</div>
                <h2 className="text-lg font-bold text-mv-navy">Electric Lamp: Anatomy &amp; Types</h2>
              </div>
              <div className="inline-flex rounded-full border border-mv-border bg-mv-mist p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.play('click');
                    setLampTab('bulb');
                  }}
                  className={`px-3 py-1 rounded-full transition ${lampTab === 'bulb' ? 'mv-pill-active' : 'text-mv-slate'}`}
                >
                  Incandescent (Fig. 3.4)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.play('click');
                    setLampTab('led');
                  }}
                  className={`px-3 py-1 rounded-full transition ${lampTab === 'led' ? 'mv-pill-active' : 'text-mv-slate'}`}
                >
                  LED (Fig. 3.6)
                </button>
              </div>
            </div>

            {lampTab === 'bulb' ? (
              <div className="blueprint-grid rounded-xl border border-mv-border p-3">
                <svg viewBox="0 0 420 155" className="w-full h-auto max-h-[165px]">
                  <circle cx="210" cy="60" r="38" fill="#FEF9C3" stroke="#0e2433" strokeWidth="2.4" />
                  <line x1="196" y1="92" x2="196" y2="56" stroke="#475569" strokeWidth="2.6" />
                  <line x1="224" y1="92" x2="224" y2="56" stroke="#475569" strokeWidth="2.6" />
                  <path d="M196 56 L203 42 L210 54 L217 42 L224 56" fill="none" stroke="#d9911e" strokeWidth="2.8" />
                  <rect x="190" y="96" width="40" height="32" rx="4" fill="#94a3b8" stroke="#0e2433" strokeWidth="2" />
                  <rect x="198" y="128" width="24" height="10" rx="3" fill="#475569" stroke="#0e2433" strokeWidth="1.8" />
                  {/* Labels from NCERT Fig 3.4(a) */}
                  <line x1="176" y1="40" x2="115" y2="30" stroke="#445562" strokeWidth="1.4" />
                  <text x="110" y="34" fill="#0e2433" fontSize="11" fontWeight="600" textAnchor="end">Glass bulb</text>
                  <line x1="210" y1="44" x2="300" y2="28" stroke="#445562" strokeWidth="1.4" />
                  <text x="306" y="32" fill="#d9911e" fontSize="11" fontWeight="700">Filament</text>
                  <line x1="196" y1="74" x2="115" y2="74" stroke="#445562" strokeWidth="1.4" />
                  <text x="110" y="78" fill="#0e2433" fontSize="11" fontWeight="600" textAnchor="end">Thick wire</text>
                  <line x1="230" y1="112" x2="300" y2="102" stroke="#445562" strokeWidth="1.4" />
                  <text x="306" y="106" fill="#0e2433" fontSize="11" fontWeight="600">Metal case (terminal 1)</text>
                  <line x1="218" y1="134" x2="300" y2="138" stroke="#445562" strokeWidth="1.4" />
                  <text x="306" y="142" fill="#0e2433" fontSize="11" fontWeight="600">Metal tip (terminal 2)</text>
                </svg>
              </div>
            ) : (
              <div className="bg-mv-lab rounded-xl border border-mv-border p-4 flex flex-wrap items-center justify-around gap-4">
                <div className="flex items-end gap-3">
                  <LedSvg lit color="red" className="w-10 h-14" />
                  <LedSvg lit color="amber" className="w-10 h-14" />
                  <LedSvg lit color="green" className="w-10 h-14" />
                </div>
                <div className="max-w-xs text-xs sm:text-sm text-mv-slate space-y-1">
                  <p><strong className="text-mv-navy">No filament!</strong> Uses less energy &amp; lasts longer.</p>
                  <p><strong>Longer wire</strong> = Positive <code>(+)</code> · <strong>Shorter wire</strong> = Negative <code>(−)</code>.</p>
                  <p className="text-mv-forest font-semibold">Current passes in ONE direction only!</p>
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(3)}
            className="w-fit inline-flex items-center gap-1.5 text-xs font-bold text-mv-forest hover:underline"
          >
            Try Activity 3.5 &amp; 3.7: Flip the LED! <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>

        {/* Section 3.2.6 Switch quick toggle */}
        <article className="lg:col-span-5 bg-white border border-mv-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono font-bold text-mv-amber">SECTION 3.2.6 · PAGE 32</div>
                <h2 className="text-lg font-bold text-mv-navy">Electric Switch</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('click');
                  setSwitchClosed((v) => !v);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                  switchClosed ? 'mv-pill-active' : 'mv-pill-glass'
                }`}
              >
                {switchClosed ? 'ON (Closed)' : 'OFF (Open)'}
              </button>
            </div>
            <div className="blueprint-grid rounded-xl border border-mv-border p-4 flex flex-col items-center gap-2">
              <SymbolSwitch closed={switchClosed} className="w-28 h-14" />
              <span className="text-xs font-semibold text-mv-ink text-center">
                {switchClosed
                  ? 'Safety pin touches both pins → Closed loop → Lamp glows!'
                  : 'Air gap breaks the loop → Open circuit → Lamp stays dark.'}
              </span>
            </div>
            <p className="text-xs text-mv-slate">
              A switch can be placed <strong>anywhere</strong> in a circuit. Direction of current is taken from <strong>+ to −</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(4)}
            className="w-fit inline-flex items-center gap-1.5 text-xs font-bold text-mv-forest hover:underline"
          >
            Try Activity 3.8: Corkboard SOS Switch <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </article>
      </div>

      {/* Interactive NCERT Table 3.1: Trying to make the lamp glow (p.29) */}
      <section className="bg-white border border-mv-border rounded-2xl p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-bold text-mv-amber">ACTIVITY 3.6 · TABLE 3.1 · PAGE 29</div>
            <h2 className="text-lg font-bold text-mv-navy">Trying to Make the Lamp Glow (6 NCERT Arrangements)</h2>
            <p className="text-xs text-mv-slate">Tap each card to test whether the bulb glows or stays dark.</p>
          </div>
          <button
            type="button"
            onClick={() => setTested31({})}
            className="mv-pill-glass px-3 py-1 rounded-full text-xs font-semibold"
          >
            Reset Table
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {TABLE_3_1.map((row) => {
            const revealed = Boolean(tested31[row.no]);
            return (
              <button
                key={row.no}
                type="button"
                onClick={() => {
                  audioEngine.play(row.glows ? 'chime' : 'buzz');
                  setTested31((prev) => ({ ...prev, [row.no]: true }));
                }}
                className={`text-left rounded-xl border-2 p-3 transition flex flex-col justify-between gap-2 ${
                  revealed
                    ? row.glows
                      ? 'border-mv-emerald bg-mv-lab'
                      : 'border-slate-300 bg-slate-50'
                    : 'border-mv-border bg-white hover:border-mv-amber'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-mv-forest">S.No. {row.no}</span>
                  {revealed && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        row.glows ? 'bg-mv-forest text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {row.glows ? 'GLOWS' : 'NO'}
                    </span>
                  )}
                </div>
                <div className="flex justify-center py-1">
                  <svg viewBox="0 0 80 44" className="w-16 h-9">
                    <rect x="6" y="8" width="14" height="28" rx="3" fill="#c94e4e" stroke="#0e2433" strokeWidth="1.5" />
                    <circle cx="62" cy="22" r="10" fill={revealed && row.glows ? '#f4c95d' : '#f1f5f9'} stroke="#0e2433" strokeWidth="1.5" />
                    {row.no !== 3 && <path d="M13 8 Q38 0 60 12" fill="none" stroke="#16733b" strokeWidth="2" />}
                    {row.no !== 2 && row.no !== 5 && <path d="M13 36 Q38 44 58 32" fill="none" stroke="#d9911e" strokeWidth="2" />}
                    {row.no === 4 && <path d="M13 36 Q38 30 58 32" fill="none" stroke="#16733b" strokeWidth="1.5" />}
                    {row.no === 5 && <path d="M13 8 Q38 14 58 14" fill="none" stroke="#d9911e" strokeWidth="1.5" />}
                  </svg>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-mv-navy leading-tight">{row.title}</div>
                  <div className="text-[10px] text-mv-muted mt-0.5 leading-tight">{row.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3.3: Table 3.2 (ALL 7 exact NCERT symbols) + IEC/ANSI/IEEE */}
      <section className="bg-white border border-mv-border rounded-2xl p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-bold text-mv-amber">SECTION 3.3 · TABLE 3.2 · PAGES 33–34</div>
            <h2 className="text-lg font-bold text-mv-navy">7 Standard NCERT Circuit Symbols</h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenMission(5)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-mv-forest hover:underline"
          >
            Try Activity 3.10: Blueprint Translator <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {[
            { name: '1. Electric cell', el: <SymbolCell className="w-16 h-10" /> },
            { name: '2. Battery', el: <SymbolBattery className="w-20 h-10" /> },
            { name: '3. Electric lamp', el: <SymbolBulb lit className="w-16 h-10" /> },
            { name: '4. LED', el: <SymbolLed lit className="w-16 h-10" /> },
            { name: '5. Switch (ON)', el: <SymbolSwitch closed className="w-16 h-10" /> },
            { name: '6. Switch (OFF)', el: <SymbolSwitch closed={false} className="w-16 h-10" /> },
            { name: '7. Wire', el: <SymbolWire className="w-16 h-10" /> },
          ].map((s) => (
            <div
              key={s.name}
              className="blueprint-grid rounded-xl border border-mv-border p-2.5 flex flex-col items-center text-center"
            >
              {s.el}
              <div className="text-[11px] font-bold text-mv-navy mt-1">{s.name}</div>
            </div>
          ))}
        </div>

        <div className="text-xs bg-mv-ice border border-slate-200 text-mv-slate rounded-xl px-3.5 py-2.5">
          <strong className="text-mv-navy">Dive Deeper (p.34):</strong> International groups — <strong>IEC</strong>, <strong>ANSI</strong>, and <strong>IEEE</strong> — standardize these symbols so engineers across every country read the same circuit diagrams.
        </div>
      </section>

      {/* Section 3.4 Dive Deeper + Science & Society (p.36 & p.40) + Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 bg-white border border-mv-border rounded-2xl p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono font-bold text-mv-amber">SECTION 3.4 · PAGES 35–36 &amp; 40</div>
              <h2 className="text-lg font-bold text-mv-navy">Conductors, Insulators &amp; Types of Cells</h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenMission(6)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-mv-forest hover:underline"
            >
              Table 3.3 Tester <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-mv-lab border border-mv-border p-3.5 space-y-1">
              <div className="font-bold text-mv-forest flex items-center gap-1.5">
                <Zap className="w-4 h-4" /> Good Conductors
              </div>
              <p className="text-mv-slate leading-relaxed">
                <strong>Silver, copper &amp; gold</strong> are the best conductors (copper is used widely because it costs less). <strong>Graphite</strong> pencil lead conducts too!
              </p>
            </div>
            <div className="rounded-xl bg-mv-mist border border-mv-border p-3.5 space-y-1">
              <div className="font-bold text-mv-navy flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-mv-amber" /> Insulators (Safety)
              </div>
              <p className="text-mv-slate leading-relaxed">
                Plastic, rubber, dry wood, glass, wax &amp; ceramics stop current. They cover wires, plugs, and switches to protect us from shocks.
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 flex items-start gap-2">
            <BatteryCharging className="w-4 h-4 text-mv-amber shrink-0 mt-0.5" />
            <span>
              <strong>Science &amp; Society (p.40):</strong> <em>DC vs AC</em> — batteries give Direct Current (DC); wall sockets supply Alternating Current (AC). Cells come as <strong>cylindrical</strong> (torch, remote), <strong>button cells</strong> (watch, hearing aid), and <strong>rechargeable</strong> (phones, laptops, EVs).
            </span>
          </div>
          {testedMaterials.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {testedMaterials.map((r) => (
                <span
                  key={r.id}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                    r.classification === 'Conductor'
                      ? 'bg-mv-lab border-mv-border text-mv-forest'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  {r.name}: {r.classification}
                </span>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-mv-border rounded-2xl p-5 space-y-3 shadow-xs">
          <h2 className="text-sm font-bold text-mv-navy flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-mv-amber" />
            Saved Cheat Sheet Notes ({unlockedNotes.length})
          </h2>
          {unlockedNotes.length === 0 ? (
            <div className="text-xs text-mv-muted bg-mv-mist border border-dashed border-mv-border rounded-xl p-4 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-mv-emerald shrink-0 mt-0.5" />
              Complete any simulation activity or Circuit Duel recap to save key rules here automatically.
            </div>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {unlockedNotes.map((n, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-xs text-mv-ink bg-mv-lab border border-mv-border rounded-xl p-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-mv-forest shrink-0 mt-0.5" />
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
