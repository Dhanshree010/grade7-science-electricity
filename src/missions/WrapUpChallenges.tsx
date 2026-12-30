import React, { useRef, useState } from 'react';
import { ArrowLeft, Award, CheckCircle2, Download, PenTool, Printer, RotateCcw } from 'lucide-react';
import {
  SymbolBattery,
  SymbolBulb,
  SymbolCell,
  SymbolLed,
  SymbolSwitch,
  SymbolWire,
} from '../components/HardwareSvgs';
import { audioEngine } from '../engine/audioEngine';
import type { TestedMaterialRow } from '../engine/progressStore';
import { MISSIONS, type Dict } from '../data/missions';

interface WrapUpProps {
  dict: Dict;
  completedMissions: number[];
  testedMaterials: TestedMaterialRow[];
  wrapUpCompleted: string[];
  onCompletePart: (partId: string) => void;
  onBack?: () => void;
}

const AUDIT_MISTAKES = [
  {
    id: 'battery-clash',
    label: 'Battery cells pointing + to +',
    fix: 'Join positive (+) metal cap to negative (−) flat disc!',
  },
  {
    id: 'led-arrows',
    label: 'LED missing emitted-light arrows',
    fix: 'Add two outward diagonal arrows next to the LED triangle!',
  },
  {
    id: 'wire-through-bulb',
    label: 'Wire drawn straight through bulb glass',
    fix: 'Connect wires strictly to the two metal base terminals!',
  },
];

const TILE_SCENARIOS = [
  {
    id: 'gloves',
    question: 'Why do electricians wear rubber gloves while repairing switches?',
    answer: ['Rubber', 'is an insulator', 'so it blocks current'],
    pool: ['Rubber', 'Copper', 'is an insulator', 'is a conductor', 'so it blocks current', 'so it speeds current'],
  },
  {
    id: 'unstripped',
    question: "Why didn't Ravi's bulb glow when the plastic coating stayed on the wire ends?",
    answer: ['Plastic coating', 'is an insulator', 'so it blocks current'],
    pool: ['Plastic coating', 'Bare copper', 'is an insulator', 'produces voltage', 'so it blocks current', 'so it melts the filament'],
  },
  {
    id: 'wet-hands',
    question: 'Why is touching an electrical plug with wet hands dangerous?',
    answer: ['Water on hands', 'conducts electricity', 'causing electric shock'],
    pool: ['Water on hands', 'Dry rubber', 'conducts electricity', 'blocks all charge', 'causing electric shock', 'saving battery life'],
  },
];

export const WrapUpChallenges: React.FC<WrapUpProps> = ({
  dict,
  completedMissions,
  testedMaterials,
  wrapUpCompleted,
  onCompletePart,
  onBack,
}) => {
  const [circled, setCircled] = useState<string[]>([]);
  const [tilePicks, setTilePicks] = useState<Record<string, string[]>>({});
  const [tileMsg, setTileMsg] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);

  const auditDone = circled.length === AUDIT_MISTAKES.length || wrapUpCompleted.includes('audit');

  const solvedScenarios = TILE_SCENARIOS.filter((s) => {
    const picked = tilePicks[s.id] ?? [];
    return picked.length === 3 && picked.every((w, i) => w === s.answer[i]);
  });
  const tilesDone = solvedScenarios.length === TILE_SCENARIOS.length || wrapUpCompleted.includes('tiles');

  const handleCircleMistake = (id: string) => {
    audioEngine.unlock();
    if (circled.includes(id)) return;
    audioEngine.play('snap');
    const next = [...circled, id];
    setCircled(next);
    if (next.length === AUDIT_MISTAKES.length) {
      audioEngine.play('success');
      onCompletePart('audit');
    }
  };

  const handlePickTile = (scenarioId: string, phrase: string) => {
    audioEngine.unlock();
    const scenario = TILE_SCENARIOS.find((s) => s.id === scenarioId)!;
    const current = tilePicks[scenarioId] ?? [];
    if (current.length >= 3 || current.includes(phrase)) return;

    const expected = scenario.answer[current.length];
    if (phrase === expected) {
      audioEngine.play('chime');
      const next = [...current, phrase];
      const updated = { ...tilePicks, [scenarioId]: next };
      setTilePicks(updated);
      setTileMsg(`Nice! "${next.join(' ')}"`);
      const allNow = TILE_SCENARIOS.every((s) => {
        const p = updated[s.id] ?? [];
        return p.length === 3 && p.every((w, i) => w === s.answer[i]);
      });
      if (allNow) {
        audioEngine.play('success');
        onCompletePart('tiles');
      }
    } else {
      audioEngine.play('buzz');
      setTileMsg(`Try a different tile for slot #${current.length + 1} in "${scenario.question}"`);
    }
  };

  const handleDownloadLabCardPng = () => {
    const c = document.createElement('canvas');
    c.width = 1000;
    c.height = 640;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 960, 600);

    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('Junior Circuit Engineer — Lab Card', 56, 86);
    ctx.fillStyle = '#D97706';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('NCERT Grade 7 Science (Curiosity) • Ch 3: Electricity • medhavatika.com', 56, 118);

    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`Missions Mastered: ${completedMissions.length} / 6`, 56, 174);
    ctx.fillText(`Materials Tested: ${testedMaterials.length}`, 380, 174);

    ctx.font = '15px monospace';
    let y = 220;
    testedMaterials.slice(0, 10).forEach((row) => {
      ctx.fillStyle = row.classification === 'Conductor' ? '#0D9488' : '#475569';
      ctx.fillText(`${row.name.padEnd(24, ' ')}  ->  ${row.actual.toUpperCase()}  (${row.classification})`, 56, y);
      y += 28;
    });

    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Key Symbols: Cell (+ / −)  •  Battery  •  Filament Bulb  •  LED (+ Arrows)  •  Switch  •  Wire', 56, 560);

    const link = document.createElement('a');
    link.download = 'medhavatika-junior-circuit-engineer-card.png';
    link.href = c.toDataURL('image/png');
    link.click();
    audioEngine.play('chime');
  };

  return (
    <div className="max-w-6xl mx-auto px-3 md:px-5 py-5 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{dict.app.wrapUpTitle}</h1>
          <p className="text-sm text-slate-600 mt-0.5">{dict.app.wrapUpDesc}</p>
        </div>
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              audioEngine.play('click');
              setCircled([]);
              setTilePicks({});
              setTileMsg(null);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 text-xs font-medium text-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Activities
          </button>
        </div>
      </div>

      {/* Challenge 1: Red-Pen Diagram Audit */}
      <section className="no-print bg-white border border-gridline rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
            <PenTool className="w-4 h-4 text-fault" />
            1. Red-Pen Diagram Audit — Circle All 3 Mistakes
          </h2>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-rose-50 text-fault border border-rose-200">
            {auditDone ? '3/3 Fixed ✓' : `${circled.length}/3 Found`}
          </span>
        </div>

        <div className="blueprint-grid rounded-2xl border-2 border-slate-200 p-4">
          <svg viewBox="0 0 760 220" className="w-full h-auto max-h-[240px]">
            {/* Outer loop */}
            <rect x="70" y="38" width="620" height="145" rx="8" fill="none" stroke="#1E293B" strokeWidth="3" />

            {/* Mistake 1: + to + Battery */}
            <g className="cursor-pointer" onClick={() => handleCircleMistake('battery-clash')}>
              <rect x="255" y="12" width="160" height="54" fill="#F8FAFC" />
              <line x1="255" y1="38" x2="295" y2="38" stroke="#1E293B" strokeWidth="3" />
              <line x1="295" y1="18" x2="295" y2="58" stroke="#1E293B" strokeWidth="3" />
              <line x1="309" y1="27" x2="309" y2="49" stroke="#1E293B" strokeWidth="6" />
              <line x1="309" y1="38" x2="352" y2="38" stroke="#1E293B" strokeWidth="3" />
              <line x1="352" y1="27" x2="352" y2="49" stroke="#1E293B" strokeWidth="6" />
              <line x1="366" y1="18" x2="366" y2="58" stroke="#1E293B" strokeWidth="3" />
              <line x1="366" y1="38" x2="415" y2="38" stroke="#1E293B" strokeWidth="3" />
              <text x="330" y="18" fill="#D97706" fontSize="11" textAnchor="middle" fontFamily="JetBrains Mono, monospace">− to − (!)</text>
              {(circled.includes('battery-clash') || auditDone) && (
                <ellipse cx="330" cy="38" rx="64" ry="30" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 5" />
              )}
            </g>

            {/* Mistake 2: LED missing light arrows */}
            <g className="cursor-pointer" onClick={() => handleCircleMistake('led-arrows')}>
              <rect x="650" y="75" width="76" height="72" fill="#F8FAFC" />
              <polygon points="670,92 710,92 690,126" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
              <line x1="668" y1="126" x2="712" y2="126" stroke="#1E293B" strokeWidth="3" />
              {(circled.includes('led-arrows') || auditDone) && (
                <>
                  <ellipse cx="690" cy="110" rx="40" ry="36" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 5" />
                  <path d="M716 98 L732 84 M724 84 L732 84 L732 92" stroke="#0D9488" strokeWidth="2.5" fill="none" />
                </>
              )}
            </g>

            {/* Mistake 3: Wire cutting straight through bulb glass */}
            <g className="cursor-pointer" onClick={() => handleCircleMistake('wire-through-bulb')}>
              <circle cx="380" cy="183" r="24" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
              <line x1="340" y1="183" x2="420" y2="183" stroke="#EF4444" strokeWidth="3" />
              {(circled.includes('wire-through-bulb') || auditDone) && (
                <ellipse cx="380" cy="183" rx="42" ry="30" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="8 5" />
              )}
            </g>

            <text x="150" y="114" fill="#475569" fontSize="13" fontWeight="700" fontFamily="sans-serif">
              Click each mistake on this notebook drawing!
            </text>
          </svg>
        </div>

        <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
          {AUDIT_MISTAKES.map((m) => {
            const found = circled.includes(m.id) || auditDone;
            return (
              <div
                key={m.id}
                className={`rounded-xl border p-3 ${
                  found ? 'bg-teal-50 border-verified text-teal-950' : 'bg-slate-50 border-gridline text-slate-500'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${found ? 'text-verified' : 'text-slate-300'}`} />
                  {found ? m.label : 'Hidden mistake — click diagram!'}
                </div>
                {found && <p className="mt-1 text-[11.5px]">{m.fix}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Challenge 2: Real-World Tile Builder */}
      <section className="no-print bg-white border border-gridline rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink">
            2. Real-World Tile Builder — Everyday Reasoning
          </h2>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-teal-50 text-verified border border-teal-200">
            {tilesDone ? '3/3 Complete ✓' : `${solvedScenarios.length}/3 Built`}
          </span>
        </div>

        {tileMsg && (
          <div className="text-xs font-bold px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-950">
            {tileMsg}
          </div>
        )}

        <div className="space-y-4">
          {TILE_SCENARIOS.map((s) => {
            const picked = tilePicks[s.id] ?? [];
            const solved = picked.length === 3 && picked.every((w, i) => w === s.answer[i]);
            return (
              <div key={s.id} className="rounded-xl border border-gridline bg-slate-50 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink">{s.question}</h3>
                  {!solved && picked.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTilePicks((p) => ({ ...p, [s.id]: [] }))}
                      className="text-xs text-slate-500 hover:text-ink inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  )}
                </div>

                {/* 3 Sentence slots */}
                <div className="flex flex-wrap items-center gap-2">
                  {[0, 1, 2].map((slot) => (
                    <span
                      key={slot}
                      className={`min-w-[130px] px-3 py-1.5 rounded-lg border-2 text-xs font-bold text-center ${
                        picked[slot]
                          ? 'bg-teal-50 border-verified text-verified'
                          : 'bg-white border-dashed border-slate-300 text-slate-400'
                      }`}
                    >
                      {picked[slot] ?? `Slot ${slot + 1}`}
                    </span>
                  ))}
                  {solved && <CheckCircle2 className="w-5 h-5 text-verified" />}
                </div>

                {!solved && (
                  <div className="flex flex-wrap gap-2">
                    {s.pool.map((phrase) => (
                      <button
                        key={phrase}
                        type="button"
                        disabled={picked.includes(phrase)}
                        onClick={() => handlePickTile(s.id, phrase)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-copper hover:bg-amber-50 text-xs font-semibold text-ink disabled:opacity-40 transition"
                      >
                        {phrase}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Challenge 3: One-Page Visual Summary & Printable Lab Card */}
      <section
        ref={summaryRef}
        className="bg-white border-2 border-verified rounded-2xl p-6 space-y-5 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gridline pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center">
              <Award className="w-7 h-7 text-copper" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-ink">
                Junior Circuit Engineer — One-Page Lab Card
              </h2>
              <p className="text-xs text-slate-500">
                {dict.app.subtitle} • medhavatika.com
              </p>
            </div>
          </div>

          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadLabCardPng}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-verified text-white text-xs font-extrabold hover:brightness-105"
            >
              <Download className="w-4 h-4" />
              Export PNG
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-ink text-xs font-bold hover:bg-slate-50"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* 6 NCERT Symbols row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {[
            { name: 'Cell', el: <SymbolCell className="w-16 h-10" /> },
            { name: 'Battery', el: <SymbolBattery className="w-20 h-10" /> },
            { name: 'Bulb', el: <SymbolBulb lit className="w-16 h-10" /> },
            { name: 'LED', el: <SymbolLed lit className="w-16 h-10" /> },
            { name: 'Switch', el: <SymbolSwitch closed className="w-16 h-10" /> },
            { name: 'Wire', el: <SymbolWire className="w-16 h-10" /> },
          ].map((s) => (
            <div key={s.name} className="blueprint-grid rounded-xl border border-gridline p-2 flex flex-col items-center">
              {s.el}
              <span className="text-[11px] font-bold text-ink mt-1">{s.name}</span>
            </div>
          ))}
        </div>

        {/* Skill checklist + Material log */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-gridline p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Mastered NCERT Subtopics ({completedMissions.length}/6)
            </h3>
            <ul className="space-y-1.5 text-xs">
              {MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                const key = String(m.id) as '1' | '2' | '3' | '4' | '5' | '6';
                return (
                  <li key={m.id} className="flex items-center gap-2 font-semibold text-ink">
                    <CheckCircle2 className={`w-4 h-4 ${done ? 'text-verified' : 'text-slate-300'}`} />
                    <span>{dict.missions[key].subtopic} — {dict.missions[key].title}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-xl border border-gridline p-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Your Conductor vs. Insulator Table ({testedMaterials.length})
            </h3>
            {testedMaterials.length === 0 ? (
              <p className="text-xs text-slate-500">Complete Mission 6 tests to populate this table.</p>
            ) : (
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {testedMaterials.map((r) => (
                  <div
                    key={r.id}
                    className={`px-2 py-1 rounded border font-semibold ${
                      r.classification === 'Conductor'
                        ? 'bg-teal-50 border-teal-200 text-teal-900'
                        : 'bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    {r.name}: {r.classification}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
