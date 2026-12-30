import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, AlertTriangle, ArrowRight } from 'lucide-react';
import duelEn from './i18n/en.json';
import {
  calcR2Points,
  type ConfidenceLevel,
  type MissedTrap,
  type PredictionChoice,
  type Round2Lock,
} from './duelTypes';
import { audioEngine } from '../engine/audioEngine';

interface Round2Props {
  pollIds: string[];
  myName: string;
  opponentName: string;
  opponentLock: Round2Lock | null;
  timeLeftSec: number;
  hintOpen: boolean;
  onLockIn: (lock: Round2Lock) => void;
  onScoreUpdate: (pollIndex: number, myDelta: number, oppDelta: number, missedTrap?: MissedTrap) => void;
  onAdvancePoll: () => void;
  pollIndex: number;
  revealed: boolean;
}

const CONF_OPTIONS: Array<{ id: ConfidenceLevel; label: string }> = [
  { id: 'guessing', label: duelEn.rounds.r2.confidenceLevels.guessing },
  { id: 'fairly_sure', label: duelEn.rounds.r2.confidenceLevels.fairly_sure },
  { id: 'certain', label: duelEn.rounds.r2.confidenceLevels.certain },
];

const PollIllustration: React.FC<{ pollId: string; revealed: boolean; glows: boolean }> = ({
  pollId,
  revealed,
  glows,
}) => {
  const lit = revealed && glows;
  return (
    <svg viewBox="0 0 460 175" className="w-full h-auto max-h-[200px]">
      {/* Battery at left */}
      <rect x="28" y="62" width="38" height="58" rx="6" fill="#334155" stroke="#1E293B" strokeWidth="2.2" />
      <rect x="28" y="62" width="38" height="24" rx="5" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.2" />
      <rect x="40" y="54" width="14" height="8" rx="2" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
      <text x="47" y="79" fill="#1E293B" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">+</text>
      <text x="47" y="112" fill="#FFFFFF" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">−</text>

      {/* Wires */}
      <path d="M47 54 V30 H230" fill="none" stroke="#D97706" strokeWidth="4" />
      <path d="M47 120 V146 H230" fill="none" stroke="#D97706" strokeWidth="4" />
      <path d="M230 30 H370 V68" fill="none" stroke="#D97706" strokeWidth="4" />
      <path d="M230 146 H370 V118" fill="none" stroke="#D97706" strokeWidth="4" />

      {lit && (
        <>
          <path d="M47 30 H370 V68" fill="none" stroke="#FEF08A" strokeWidth="2.5" strokeDasharray="6 12" className="animate-current" />
          <path d="M370 118 V146 H47" fill="none" stroke="#FEF08A" strokeWidth="2.5" strokeDasharray="6 12" className="animate-current" />
        </>
      )}

      {/* Center trick element */}
      {pollId === 'graphite_pencil' && (
        <g>
          <rect x="165" y="132" width="130" height="26" rx="4" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <polygon points="165,132 142,145 165,158" fill="#E2B887" stroke="#92400E" strokeWidth="1.8" />
          <polygon points="295,132 318,145 295,158" fill="#E2B887" stroke="#92400E" strokeWidth="1.8" />
          <line x1="142" y1="145" x2="318" y2="145" stroke="#334155" strokeWidth="4" />
          <text x="230" y="124" fill="#1E293B" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Graphite Core (Both Ends Sharp)</text>
        </g>
      )}
      {pollId === 'unstripped_tip' && (
        <g>
          <rect x="175" y="136" width="110" height="20" rx="6" fill="#2563EB" stroke="#1E293B" strokeWidth="2" />
          <text x="230" y="126" fill="#EF4444" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Plastic Jacket Still On!</text>
        </g>
      )}
      {pollId === 'foil_vs_ruler' && (
        <g>
          <rect x="175" y="136" width="110" height="20" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <text x="230" y="126" fill="#1E293B" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">Aluminium Foil Strip</text>
        </g>
      )}
      {pollId === 'both_wires_one_base' && (
        <text x="230" y="134" fill="#EF4444" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">
          Both wires clipped to side collar only!
        </text>
      )}

      {/* Load: LED or Bulb */}
      {pollId === 'reversed_led' ? (
        <g>
          <path d="M352 104 V82 A18 18 0 0 1 388 82 V104 Z" fill="#DCFCE7" stroke="#15803D" strokeWidth="2.4" />
          <line x1="362" y1="68" x2="362" y2="54" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="378" y1="68" x2="378" y2="46" stroke="#D97706" strokeWidth="3.5" />
          <text x="338" y="64" fill="#1E293B" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">−</text>
          <text x="394" y="64" fill="#D97706" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
        </g>
      ) : (
        <g>
          {lit && <circle cx="370" cy="92" r="38" fill="#FACC15" fillOpacity="0.45" className="animate-soft-pulse" />}
          <circle cx="370" cy="92" r="24" fill={lit ? '#FEF08A' : '#FFFFFF'} stroke="#1E293B" strokeWidth="2.5" />
          <path d="M358 96 L364 80 L370 94 L376 80 L382 96" fill="none" stroke={lit ? '#EA580C' : '#64748B'} strokeWidth="2.4" />
        </g>
      )}
    </svg>
  );
};

export const Round2ConfidenceClash: React.FC<Round2Props> = ({
  pollIds,
  myName,
  opponentName,
  opponentLock,
  timeLeftSec,
  hintOpen,
  onLockIn,
  onScoreUpdate,
  onAdvancePoll,
  pollIndex,
  revealed,
}) => {
  const [prediction, setPrediction] = useState<PredictionChoice>('glow');
  const [confidence, setConfidence] = useState<ConfidenceLevel>('fairly_sure');
  const [myLock, setMyLock] = useState<Round2Lock | null>(null);
  const [scoredPollIdx, setScoredPollIdx] = useState<number | null>(null);

  const pollId = pollIds[pollIndex] ?? duelEn.polls[0].id;
  const poll = duelEn.polls.find((p) => p.id === pollId) ?? duelEn.polls[0];
  const correctChoice = poll.correct as PredictionChoice;

  // Reset local pick when poll advances
  useEffect(() => {
    setMyLock(null);
    setPrediction('glow');
    setConfidence('fairly_sure');
  }, [pollIndex]);

  useEffect(() => {
    if (timeLeftSec <= 5 && timeLeftSec > 0 && !revealed) {
      audioEngine.play('tick');
    }
  }, [timeLeftSec, revealed]);

  // Calculate score once when revealed
  useEffect(() => {
    if (!revealed || scoredPollIdx === pollIndex) return;
    setScoredPollIdx(pollIndex);

    const myResult = myLock
      ? calcR2Points(myLock.prediction, correctChoice, myLock.confidence)
      : { delta: 0, isBrainReset: false };

    const oppResult = opponentLock
      ? calcR2Points(opponentLock.prediction, correctChoice, opponentLock.confidence)
      : { delta: 0, isBrainReset: false };

    const missed: MissedTrap | undefined =
      myLock && myLock.prediction !== correctChoice && myLock.confidence !== 'guessing'
        ? {
            pollId: poll.id,
            title: poll.title,
            explanation: poll.explanation,
            ncertRef: poll.ncertRef,
          }
        : undefined;

    audioEngine.play(myResult.delta > 0 ? 'chime' : myResult.isBrainReset ? 'buzz' : 'click');
    onScoreUpdate(pollIndex, myResult.delta, oppResult.delta, missed);
  }, [revealed, pollIndex, scoredPollIdx, myLock, opponentLock, correctChoice, poll, onScoreUpdate]);

  const handleLock = () => {
    if (myLock || revealed) return;
    audioEngine.unlock();
    audioEngine.play('snap');
    const lock: Round2Lock = { pollIndex, prediction, confidence };
    setMyLock(lock);
    onLockIn(lock);
  };

  const myResult = myLock ? calcR2Points(myLock.prediction, correctChoice, myLock.confidence) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <section className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="text-xs font-mono font-semibold text-copper">
              {duelEn.rounds.r2.label} · Setup {pollIndex + 1}/3
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-ink">{poll.title}</h2>
          </div>
          <span
            className={`font-mono text-sm font-bold px-3 py-1 rounded-lg border ${
              timeLeftSec <= 5 && !revealed
                ? 'bg-rose-50 border-rose-200 text-fault'
                : 'bg-slate-50 border-slate-200 text-ink'
            }`}
          >
            {revealed ? 'REVEALED' : `${timeLeftSec}s`}
          </span>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">{poll.setup}</p>

        {/* Setup diagram */}
        <div className="blueprint-grid rounded-xl border border-slate-200 p-3 sm:p-4">
          <PollIllustration
            pollId={poll.id}
            revealed={revealed}
            glows={correctChoice === 'glow'}
          />
        </div>

        {/* Reveal Overlay: Baseline Bar + Ghost Markers + Exam-Trap Pill */}
        {revealed && (
          <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                {correctChoice === 'glow' ? (
                  <CheckCircle2 className="w-5 h-5 text-verified" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-fault" />
                )}
                Real Outcome: {correctChoice === 'glow' ? 'WILL GLOW!' : 'STAYS DARK!'}
              </div>

              {myResult?.isBrainReset ? (
                <span className="px-2.5 py-1 rounded-full bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold">
                  {duelEn.rounds.r2.brainReset}
                </span>
              ) : myResult ? (
                <span className="px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-verified text-xs font-bold">
                  {myResult.delta > 0 ? `+${myResult.delta} pts` : '0 pts'}
                </span>
              ) : null}
            </div>

            {/* Baseline bar: Typical Grade 7 guesses + Ghost Marker ticks */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-medium text-slate-600">
                <span>Stays Dark ({100 - poll.typicalGlowPct}%)</span>
                <span>{duelEn.rounds.r2.baselineLabel}</span>
                <span>Will Glow ({poll.typicalGlowPct}%)</span>
              </div>
              <div className="relative h-6 rounded-full bg-slate-200 overflow-hidden flex border border-slate-300">
                <div
                  className="bg-slate-400/55 h-full"
                  style={{ width: `${100 - poll.typicalGlowPct}%` }}
                />
                <div
                  className="bg-amber-400/65 h-full"
                  style={{ width: `${poll.typicalGlowPct}%` }}
                />
                {/* Ghost marker ticks */}
                {myLock && (
                  <span
                    title={`${myName}: ${myLock.prediction}`}
                    className="absolute top-0 bottom-0 w-1.5 bg-verified border border-white"
                    style={{ left: myLock.prediction === 'glow' ? '82%' : '18%' }}
                  />
                )}
                {opponentLock && (
                  <span
                    title={`${opponentName}: ${opponentLock.prediction}`}
                    className="absolute top-0 bottom-0 w-1.5 bg-ink border border-white"
                    style={{ left: opponentLock.prediction === 'glow' ? '76%' : '24%' }}
                  />
                )}
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                <span className="text-verified">
                  ● {myName}: {myLock ? `${myLock.prediction === 'glow' ? 'Glow' : 'Dark'} (${myLock.confidence.replace('_', ' ')})` : 'No pick'}
                </span>
                <span className="text-ink">
                  ● {opponentName}: {opponentLock ? `${opponentLock.prediction === 'glow' ? 'Glow' : 'Dark'} (${opponentLock.confidence.replace('_', ' ')})` : 'No pick'}
                </span>
              </div>
            </div>

            {/* 1-line Exam Trap Pill */}
            <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium">
              <strong>{duelEn.rounds.r2.examTrapPrefix}</strong> {poll.trap}
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.play('click');
                onAdvancePoll();
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-verified hover:bg-teal-700 text-white text-sm font-semibold transition"
            >
              {pollIndex < 2 ? 'Next Poll →' : 'Start Round 3: Sabotage & Fix'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Prediction & Confidence Dial Dock */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-3">
        {hintOpen && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed">
            <strong>Hint:</strong> {duelEn.rounds.r2.hint}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Your Prediction
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={Boolean(myLock) || revealed}
                onClick={() => {
                  audioEngine.play('click');
                  setPrediction('glow');
                }}
                className={`min-h-[48px] rounded-xl border-2 text-xs font-bold transition ${
                  prediction === 'glow'
                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {duelEn.rounds.r2.willGlow}
              </button>
              <button
                type="button"
                disabled={Boolean(myLock) || revealed}
                onClick={() => {
                  audioEngine.play('click');
                  setPrediction('dark');
                }}
                className={`min-h-[48px] rounded-xl border-2 text-xs font-bold transition ${
                  prediction === 'dark'
                    ? 'border-ink bg-slate-100 text-ink'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {duelEn.rounds.r2.staysDark}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Confidence Dial
            </div>
            <div className="space-y-1.5">
              {CONF_OPTIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={Boolean(myLock) || revealed}
                  onClick={() => {
                    audioEngine.play('click');
                    setConfidence(c.id);
                  }}
                  className={`w-full min-h-[44px] px-3 rounded-xl border text-left text-xs font-semibold transition ${
                    confidence === c.id
                      ? 'border-verified bg-teal-50 text-verified'
                      : 'border-slate-200 bg-slate-50 text-ink'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={Boolean(myLock) || revealed}
            onClick={handleLock}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-verified hover:bg-teal-700 text-white text-sm font-semibold disabled:bg-slate-200 disabled:text-slate-500 transition"
          >
            <Lock className="w-4 h-4" />
            {myLock ? duelEn.rounds.r2.locked : duelEn.rounds.r2.lockIn}
          </button>

          <div className="text-xs text-slate-500 text-center">
            {opponentLock ? `${opponentName} is locked in ✓` : `Waiting for ${opponentName}...`}
          </div>
        </div>
      </aside>
    </div>
  );
};
