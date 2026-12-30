import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Droplets, RotateCcw, ShieldAlert, Zap } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { DryCellSvg } from './HardwareSvgs';
import type { Dict } from '../data/missions';

interface SafetyCard {
  id: string;
  label: string;
  correct: 'safe' | 'unsafe';
  reason: string;
}

const CARDS: SafetyCard[] = [
  {
    id: 'aa-cell',
    label: '1.5 V AA Dry Cell',
    correct: 'safe',
    reason: 'Low-voltage dry cells are safe for classroom experiments.',
  },
  {
    id: 'mains-socket',
    label: 'Wall Mains Socket',
    correct: 'unsafe',
    reason: 'Mains electricity can cause fatal shocks; only cells/batteries are used in class.',
  },
  {
    id: 'wet-hands',
    label: 'Handling Plug with Wet Hands',
    correct: 'unsafe',
    reason: 'Water conducts electricity and sharply raises electric shock risk.',
  },
  {
    id: 'insulated-pliers',
    label: 'Bare Copper Wire + Rubber Pliers',
    correct: 'safe',
    reason: 'Rubber handles are insulators that keep current away from your hand.',
  },
];

interface SafetyGateProps {
  dict: Dict;
  onPass: () => void;
  onBack?: () => void;
}

export const SafetyGate: React.FC<SafetyGateProps> = ({ dict, onPass, onBack }) => {
  const [sorted, setSorted] = useState<Record<string, 'safe' | 'unsafe'>>({});
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [alertText, setAlertText] = useState<string | null>(null);

  const allPassed = CARDS.every((c) => sorted[c.id] === c.correct);

  const handleSort = (card: SafetyCard, choice: 'safe' | 'unsafe') => {
    audioEngine.unlock();
    if (choice === card.correct) {
      audioEngine.play(choice === 'safe' ? 'chime' : 'snap');
      setSorted((prev) => ({ ...prev, [card.id]: choice }));
      setWrongId(null);
      setAlertText(card.correct === 'unsafe' ? card.reason : null);
    } else {
      audioEngine.play('buzz');
      setWrongId(card.id);
      setAlertText(card.reason);
      setTimeout(() => setWrongId(null), 460);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 grid lg:grid-cols-12 gap-5">
      {/* Left: Dimmed study desk hook */}
      <section className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden shadow-lg">
        <div className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full bg-bulb/15 blur-3xl" />
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
            <Zap className="w-3.5 h-3.5" />
            {dict.intro.badge}
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold mt-4 leading-tight">
            {dict.intro.title}
          </h1>
          <p className="text-sm text-slate-300 mt-2">
            Aarav &amp; Meera • {dict.app.subtitle}
          </p>
        </div>

        {/* Desk SVG */}
        <svg viewBox="0 0 420 185" className="w-full my-5 rounded-xl bg-slate-800/70 border border-slate-700 p-2">
          {/* Blinking indicator */}
          <circle cx="380" cy="28" r="11" fill="#7F1D1D" />
          <circle cx="380" cy="28" r="5" fill="#EF4444" className="animate-blink" />
          <text x="275" y="32" fill="#FCA5A5" fontSize="10" fontFamily="JetBrains Mono, monospace">POWER TRIPPED</text>

          {/* Desk surface */}
          <rect x="20" y="128" width="380" height="40" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="2" />

          {/* Dead Torch */}
          <rect x="48" y="96" width="128" height="32" rx="7" fill="#475569" stroke="#94A3B8" strokeWidth="2" />
          <polygon points="176,96 210,84 210,140 176,128" fill="#64748B" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="104" y="89" width="26" height="7" rx="3" fill="#D97706" />
          <text x="112" y="116" fill="#E2E8F0" fontSize="9.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace">DEAD TORCH</text>

          {/* Wire spool */}
          <rect x="268" y="90" width="48" height="38" rx="4" fill="#D97706" stroke="#92400E" strokeWidth="2" />
          <rect x="258" y="84" width="68" height="7" rx="3" fill="#64748B" />
          <rect x="258" y="125" width="68" height="7" rx="3" fill="#64748B" />
          <path d="M316 108 Q 345 104, 360 118 T 392 114" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <text x="292" y="150" fill="#94A3B8" fontSize="9.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace">SPARE WIRE</text>
        </svg>

        <div className="bg-amber-50 text-ink rounded-xl p-4 border-l-4 border-copper text-sm leading-relaxed shadow">
          {dict.intro.deskNote}
        </div>
      </section>

      {/* Right: Safe or Unsafe 4-card sorting gate */}
      <section className="lg:col-span-7 bg-white border border-gridline rounded-2xl p-5 md:p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{dict.intro.gateTitle}</h2>
              <p className="text-sm text-slate-500 mt-1">{dict.intro.gateSub}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                {Object.keys(sorted).length}/4
              </span>
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('click');
                  setSorted({});
                  setWrongId(null);
                  setAlertText(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 text-xs font-medium text-slate-700"
                title="Reset cards"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5 mt-5">
            {CARDS.map((card) => {
              const done = sorted[card.id];
              const isShaking = wrongId === card.id;
              return (
                <div
                  key={card.id}
                  className={`rounded-2xl border-2 p-4 flex flex-col justify-between transition ${
                    done === 'safe'
                      ? 'border-verified bg-teal-50'
                      : done === 'unsafe'
                      ? 'border-fault bg-rose-50'
                      : 'border-gridline bg-slate-50'
                  } ${isShaking ? 'animate-rattle border-fault' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-16 h-12 flex items-center justify-center">
                      {card.id === 'aa-cell' && <DryCellSvg className="w-16 h-9" label="1.5V" />}
                      {card.id === 'mains-socket' && (
                        <div className="w-11 h-11 rounded-lg bg-white border-2 border-ink flex flex-col items-center justify-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-ink" />
                          <div className="flex gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-ink" />
                            <span className="w-1.5 h-1.5 rounded-full bg-ink" />
                          </div>
                        </div>
                      )}
                      {card.id === 'wet-hands' && (
                        <div className="flex items-center gap-1 text-sky-500">
                          <Droplets className="w-7 h-7" />
                          <ShieldAlert className="w-5 h-5 text-fault" />
                        </div>
                      )}
                      {card.id === 'insulated-pliers' && (
                        <svg viewBox="0 0 64 40" className="w-14 h-10">
                          <path d="M8 32 Q22 22 36 16" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" fill="none" />
                          <path d="M14 37 Q28 27 40 20" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" fill="none" />
                          <line x1="36" y1="16" x2="48" y2="10" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
                          <line x1="40" y1="20" x2="52" y2="14" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
                          <line x1="44" y1="4" x2="56" y2="20" stroke="#D97706" strokeWidth="3" />
                        </svg>
                      )}
                    </div>
                    {done && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full text-white ${
                          done === 'safe' ? 'bg-verified' : 'bg-fault'
                        }`}
                      >
                        {done === 'safe' ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                        {done.toUpperCase()}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-ink">{card.label}</h3>

                  {!done ? (
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => handleSort(card, 'safe')}
                        className="px-2.5 py-2 rounded-lg border border-verified/40 bg-white hover:bg-teal-50 text-xs font-bold text-verified transition"
                      >
                        ✓ Safe
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSort(card, 'unsafe')}
                        className="px-2.5 py-2 rounded-lg border border-fault/40 bg-white hover:bg-rose-50 text-xs font-bold text-fault transition"
                      >
                        ⚠ Unsafe
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 mt-2">{card.reason}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs md:text-sm text-rose-900">
            <AlertTriangle className="w-4 h-4 text-fault shrink-0 mt-0.5" />
            <span>{alertText ?? dict.intro.safetyRule}</span>
          </div>

          <button
            type="button"
            disabled={!allPassed}
            onClick={() => {
              audioEngine.play('success');
              onPass();
            }}
            className={`w-full py-3 rounded-xl font-extrabold text-sm transition ${
              allPassed
                ? 'bg-verified text-white hover:brightness-105 shadow-md'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {allPassed ? dict.intro.unlockCta : 'Sort all 4 cards to unlock toolbox'}
          </button>
        </div>
      </section>
    </div>
  );
};
