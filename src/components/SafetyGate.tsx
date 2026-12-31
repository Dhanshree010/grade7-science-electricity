import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Droplets,
  RotateCcw,
  ShieldAlert,
  Zap,
  Flame,
  Lightbulb,
  Train,
  Fan,
  Tv,
  Smartphone,
  Wrench,
} from 'lucide-react';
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
    reason: 'Low-voltage dry cells (torch, clock, remote) are safe for classroom experiments.',
  },
  {
    id: 'mains-socket',
    label: 'Wall Mains Socket',
    correct: 'unsafe',
    reason: 'Mains supply (AC) can cause fatal shocks—never experiment with wall sockets!',
  },
  {
    id: 'wet-hands',
    label: 'Plug with Wet Hands / Generator',
    correct: 'unsafe',
    reason: 'Human bodies & wet hands conduct electricity; portable generators are also dangerous.',
  },
  {
    id: 'insulated-pliers',
    label: 'Wire + Rubber-Grip Pliers',
    correct: 'safe',
    reason: 'Rubber handles are insulators that protect your hand from electric current.',
  },
];

// Exact 7 headings from NCERT Grade 7 Curiosity Chapter 3, page 23
const USES_OF_ELECTRICITY = [
  { title: 'Cooking', items: 'Electric kettle, mixer grinder, toaster, oven, microwave', icon: <Flame className="w-4 h-4" /> },
  { title: 'Lighting', items: 'Homes, offices, streets, markets, factories', icon: <Lightbulb className="w-4 h-4" /> },
  { title: 'Transportation', items: 'Train, bus, car, scooter, lift, escalator', icon: <Train className="w-4 h-4" /> },
  { title: 'Heating & Cooling', items: 'Fan, room heater, immersion rod, geyser, fridge, AC', icon: <Fan className="w-4 h-4" /> },
  { title: 'Entertainment', items: 'Television, radio, speakers', icon: <Tv className="w-4 h-4" /> },
  { title: 'Communication', items: 'Mobile phone, Internet, computers', icon: <Smartphone className="w-4 h-4" /> },
  { title: 'Others', items: 'Water pump, crane, medical & factory machines', icon: <Wrench className="w-4 h-4" /> },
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
    <div className="animate-page-enter max-w-6xl mx-auto px-3 sm:px-5 py-4 space-y-5">
      {/* NCERT Page 23 Opening Story Banner: Bhakra Nangal Dam */}
      <section className="mv-cover-wash rounded-3xl border border-mv-border p-5 sm:p-6 grid lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white border border-mv-border text-mv-forest">
            <Zap className="w-3.5 h-3.5 text-mv-amber" />
            NCERT Chapter 3 Opening Story · Page 23
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-mv-navy leading-tight">
            From Bhakra Nangal Dam to Your Torch
          </h1>
          <p className="text-sm text-mv-slate leading-relaxed">
            Nihal and his classmates took a 13 km train ride from <strong>Nangal (Punjab)</strong> to <strong>Bhakra (Himachal Pradesh)</strong> along the Sutlej river to see how falling water generates electricity at the hydroelectric powerhouse. Electricity also comes from windmills, solar panels, coal, and natural gas!
          </p>
        </div>

        {/* Animated Falling Water Hydroelectric Dam SVG */}
        <div className="lg:col-span-5">
          <svg viewBox="0 0 380 155" className="w-full h-auto rounded-2xl bg-white/85 border border-mv-border shadow-xs">
            {/* Sky + Hills */}
            <rect width="380" height="155" fill="#eef7f1" />
            <path d="M0 110 Q70 30 160 85 L160 155 L0 155 Z" fill="#86c59f" />
            <path d="M220 90 Q300 22 380 78 L380 155 L220 155 Z" fill="#5da67b" />
            {/* Concrete Dam Wall */}
            <polygon points="135,44 245,44 232,140 148,140" fill="#cbd5e1" stroke="#0e2433" strokeWidth="2" />
            <rect x="135" y="40" width="110" height="10" rx="2" fill="#94a3b8" stroke="#0e2433" strokeWidth="1.5" />
            {/* Animated Falling Water Streams */}
            <line x1="168" y1="52" x2="168" y2="140" stroke="#0284c7" strokeWidth="10" strokeDasharray="10 6" className="animate-water" />
            <line x1="190" y1="52" x2="190" y2="140" stroke="#38bdf8" strokeWidth="10" strokeDasharray="10 6" className="animate-water" />
            <line x1="212" y1="52" x2="212" y2="140" stroke="#0284c7" strokeWidth="10" strokeDasharray="10 6" className="animate-water" />
            {/* River */}
            <rect x="0" y="136" width="380" height="22" fill="#7dd3fc" />
            {/* Power transmission tower */}
            <path d="M300 130 L310 60 L320 130 M302 90 H318 M294 74 H326" stroke="#0e2433" strokeWidth="1.8" fill="none" />
            <path d="M242 54 Q276 42 308 74" stroke="#d9911e" strokeWidth="2" strokeDasharray="5 7" fill="none" className="animate-current" />
            <text x="190" y="25" fill="#10552d" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
              Falling Water → Electricity → Homes &amp; Schools
            </text>
          </svg>
        </div>
      </section>

      {/* 7 Exact NCERT Uses of Electricity */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-mv-navy px-1">
          7 Everyday Uses of Electricity (NCERT Page 23)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
          {USES_OF_ELECTRICITY.map((u) => (
            <div
              key={u.title}
              className="mv-glass-strip rounded-xl p-3 flex flex-col gap-1.5 hover:border-mv-emerald transition"
            >
              <div className="w-7 h-7 rounded-lg bg-mv-lab text-mv-forest flex items-center justify-center">
                {u.icon}
              </div>
              <div className="text-xs font-bold text-mv-navy">{u.title}</div>
              <p className="text-[11px] text-mv-muted leading-snug">{u.items}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Safety Gate (NCERT Page 24 Caution + Interactive Sort) */}
      <section className="bg-white border border-mv-border rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-mv-navy">
              Safety Check: “Safe or Unsafe?” (NCERT Page 24)
            </h2>
            <p className="text-sm text-mv-slate mt-0.5">{dict.intro.gateSub}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-mv-lab text-mv-forest border border-mv-border">
              {Object.keys(sorted).length}/4
            </span>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="mv-pill-glass inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold"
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
              className="mv-pill-glass inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CARDS.map((card) => {
            const done = sorted[card.id];
            const isShaking = wrongId === card.id;
            return (
              <div
                key={card.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between transition ${
                  done === 'safe'
                    ? 'border-mv-emerald bg-mv-lab'
                    : done === 'unsafe'
                    ? 'border-mv-coral bg-rose-50'
                    : 'border-mv-border bg-mv-mist'
                } ${isShaking ? 'animate-rattle border-mv-coral' : ''}`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-16 h-12 flex items-center justify-center">
                    {card.id === 'aa-cell' && <DryCellSvg className="w-16 h-9" label="1.5V" />}
                    {card.id === 'mains-socket' && (
                      <div className="w-11 h-11 rounded-lg bg-white border-2 border-mv-ink flex flex-col items-center justify-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-mv-ink" />
                        <div className="flex gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-mv-ink" />
                          <span className="w-1.5 h-1.5 rounded-full bg-mv-ink" />
                        </div>
                      </div>
                    )}
                    {card.id === 'wet-hands' && (
                      <div className="flex items-center gap-1 text-sky-600">
                        <Droplets className="w-6 h-6" />
                        <ShieldAlert className="w-5 h-5 text-mv-coral" />
                      </div>
                    )}
                    {card.id === 'insulated-pliers' && (
                      <svg viewBox="0 0 64 40" className="w-14 h-10">
                        <path d="M8 32 Q22 22 36 16" stroke="#16733b" strokeWidth="6" strokeLinecap="round" fill="none" />
                        <path d="M14 37 Q28 27 40 20" stroke="#16733b" strokeWidth="6" strokeLinecap="round" fill="none" />
                        <line x1="36" y1="16" x2="48" y2="10" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
                        <line x1="40" y1="20" x2="52" y2="14" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
                        <line x1="44" y1="4" x2="56" y2="20" stroke="#d9911e" strokeWidth="3" />
                      </svg>
                    )}
                  </div>
                  {done && (
                    <span
                      className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full text-white ${
                        done === 'safe' ? 'bg-mv-forest' : 'bg-mv-coral'
                      }`}
                    >
                      {done === 'safe' ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                      {done.toUpperCase()}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-mv-navy">{card.label}</h3>

                {!done ? (
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => handleSort(card, 'safe')}
                      className="px-2 py-2 rounded-lg border border-mv-emerald/40 bg-white hover:bg-mv-lab text-xs font-bold text-mv-forest transition"
                    >
                      ✓ Safe
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSort(card, 'unsafe')}
                      className="px-2 py-2 rounded-lg border border-mv-coral/40 bg-white hover:bg-rose-50 text-xs font-bold text-mv-coral transition"
                    >
                      ⚠ Unsafe
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-mv-slate mt-2 leading-snug">{card.reason}</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <div className="flex-1 flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm text-rose-900">
            <AlertTriangle className="w-4 h-4 text-mv-coral shrink-0 mt-0.5" />
            <span>
              {alertText ??
                'Caution (NCERT p.24): Never experiment with home/school power supply, electric poles, or portable generators. Use only dry cells or batteries!'}
            </span>
          </div>

          <button
            type="button"
            disabled={!allPassed}
            onClick={() => {
              audioEngine.play('success');
              onPass();
            }}
            className={`px-6 py-3 rounded-full font-bold text-sm transition shrink-0 ${
              allPassed
                ? 'mv-pill-active hover:brightness-105'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {allPassed ? 'Start Activity 1 →' : 'Sort all 4 cards'}
          </button>
        </div>
      </section>
    </div>
  );
};
