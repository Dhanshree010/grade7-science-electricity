import React, { useState } from 'react';
import { ArrowLeft, BookmarkPlus, Check, RotateCcw, Trophy, Users } from 'lucide-react';
import duelEn from './i18n/en.json';
import { DuelAvatar } from './DuelAvatars';
import { totalScore, type DuelPlayer, type MissedTrap } from './duelTypes';
import { audioEngine } from '../engine/audioEngine';

interface DuelRecapProps {
  me: DuelPlayer;
  opponent: DuelPlayer;
  missedTraps: MissedTrap[];
  onSaveTrapNote: (note: string) => void;
  onRematch: () => void;
  onNewRoom: () => void;
  onBackHome: () => void;
}

export const DuelRecap: React.FC<DuelRecapProps> = ({
  me,
  opponent,
  missedTraps,
  onSaveTrapNote,
  onRematch,
  onNewRoom,
  onBackHome,
}) => {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const myTotal = totalScore(me);
  const oppTotal = totalScore(opponent);
  const isDraw = myTotal === oppTotal;
  const winner = myTotal >= oppTotal ? me : opponent;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-5 py-6 space-y-5">
      {/* Winner Header */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-copper">
          <Trophy className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">
          {isDraw ? duelEn.recap.tie : `${winner.name} ${duelEn.recap.winnerSuffix}`}
        </h1>
        <p className="text-sm text-slate-500">
          {duelEn.title} · NCERT Grade 7 Chapter 3 (Sections 3.1 – 3.4)
        </p>
      </section>

      {/* Split Scorecard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[me, opponent].map((p, idx) => {
          const score = totalScore(p);
          const isLead = !isDraw && winner.id === p.id;
          return (
            <div
              key={p.id}
              className={`bg-white rounded-2xl border-2 p-5 space-y-4 ${
                isLead ? 'border-verified' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <DuelAvatar id={p.avatar} className="w-12 h-12" />
                  <div>
                    <div className="text-base font-bold text-ink">
                      {p.name} {idx === 0 ? '(You)' : ''}
                    </div>
                    <div className="text-xs text-slate-500">
                      {duelEn.recap.fastestRepair}:{' '}
                      <span className="font-mono font-semibold text-ink">
                        {p.fastestRepairMs ? `${(p.fastestRepairMs / 1000).toFixed(1)}s` : '—'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="font-mono text-3xl font-bold text-ink">{score}</div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-lg py-2">
                  <div className="text-slate-500">R1</div>
                  <div className="font-mono font-bold text-ink mt-0.5">{p.scores.r1}</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg py-2">
                  <div className="text-slate-500">R2</div>
                  <div className="font-mono font-bold text-ink mt-0.5">{p.scores.r2}</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg py-2">
                  <div className="text-slate-500">R3</div>
                  <div className="font-mono font-bold text-ink mt-0.5">{p.scores.r3}</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg py-2">
                  <div className="text-slate-500">TB</div>
                  <div className="font-mono font-bold text-ink mt-0.5">{p.scores.tiebreaker}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* NCERT Subtopics Tested */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-bold text-slate-600 mr-1">{duelEn.recap.ncertCovered}:</span>
        {['3.2.1–3.2.2 Battery Series', '3.2.3–3.2.4 LED vs Bulb', '3.2.5 Faults & Insulation', '3.3 Symbols', '3.4 Conductors'].map((tag) => (
          <span key={tag} className="px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-verified font-semibold">
            {tag}
          </span>
        ))}
      </div>

      {/* Missed High-Confidence Traps Recap */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h2 className="text-base font-bold text-ink">{duelEn.recap.missedTraps}</h2>
        {missedTraps.length === 0 ? (
          <p className="text-sm text-verified bg-teal-50 border border-teal-200 rounded-xl p-4 font-medium">
            {duelEn.recap.noMissedTraps}
          </p>
        ) : (
          <div className="space-y-2.5">
            {missedTraps.map((t) => {
              const saved = savedIds.includes(t.pollId);
              return (
                <div
                  key={t.pollId}
                  className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-ink">
                      {t.title} <span className="font-mono text-xs text-copper">({t.ncertRef})</span>
                    </div>
                    <p className="text-xs text-slate-700 mt-0.5">{t.explanation}</p>
                  </div>
                  <button
                    type="button"
                    disabled={saved}
                    onClick={() => {
                      audioEngine.play('chime');
                      onSaveTrapNote(`${t.title} (${t.ncertRef}): ${t.explanation}`);
                      setSavedIds((prev) => [...prev, t.pollId]);
                    }}
                    className="min-h-[40px] px-3.5 rounded-lg bg-white border border-verified text-verified hover:bg-teal-50 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:bg-teal-50"
                  >
                    {saved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                    {saved ? duelEn.recap.saved : duelEn.recap.saveToSheet}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Primary CTAs */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => {
            audioEngine.play('chime');
            onRematch();
          }}
          className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-verified hover:bg-teal-700 text-white text-sm font-semibold transition"
        >
          <RotateCcw className="w-4 h-4" />
          {duelEn.recap.rematch}
        </button>
        <button
          type="button"
          onClick={onNewRoom}
          className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-ink text-sm font-semibold transition"
        >
          <Users className="w-4 h-4" />
          {duelEn.recap.newRoom}
        </button>
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          {duelEn.recap.backHome}
        </button>
      </div>
    </div>
  );
};
