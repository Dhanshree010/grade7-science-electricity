import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Layers,
  Power,
  RotateCw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import duelEn from './i18n/en.json';
import type { RemoteFault } from './duelTypes';
import { audioEngine } from '../engine/audioEngine';

interface Round1Props {
  fault: RemoteFault;
  opponentName: string;
  opponentFinishedAtMs: number | null;
  timeLeftSec: number;
  hintOpen: boolean;
  onFinish: (elapsedMs: number) => void;
}

export const Round1RemoteRace: React.FC<Round1Props> = ({
  fault,
  opponentName,
  opponentFinishedAtMs,
  timeLeftSec,
  hintOpen,
  onFinish,
}) => {
  const [startMs] = useState(() => Date.now());
  const [coverPct, setCoverPct] = useState(0);
  const [selectedTool, setSelectedTool] = useState<'scrubber' | 'cell'>('scrubber');
  const [faultCleaned, setFaultCleaned] = useState(false);

  // Cell placements: null | 'pos_left' | 'neg_left'
  // Alternating zigzag bays:
  // Bay 0 (top): spring (-) on left, flat tab (+) on right -> needs 'neg_left'
  // Bay 1 (bottom): flat tab (+) on left, spring (-) on right -> needs 'pos_left'
  const [bay0, setBay0] = useState<'neg_left' | 'pos_left' | null>(null);
  const [bay1, setBay1] = useState<'neg_left' | 'pos_left' | null>(null);
  const [rattleBay, setRattleBay] = useState<0 | 1 | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Schematic Auto-Morph + IR Camera check
  const [morphed, setMorphed] = useState(false);
  const [irHolding, setIrHolding] = useState(false);
  const [finished, setFinished] = useState(false);

  const coverRemoved = coverPct >= 75;
  const cellsValid = bay0 === 'neg_left' && bay1 === 'pos_left';
  const readyForBonus = coverRemoved && faultCleaned && cellsValid;

  useEffect(() => {
    if (timeLeftSec <= 5 && timeLeftSec > 0 && !finished) {
      audioEngine.play('tick');
    }
  }, [timeLeftSec, finished]);

  const handleCleanFault = () => {
    audioEngine.unlock();
    if (!coverRemoved) {
      audioEngine.play('buzz');
      setStatusMsg('Slide the back cover off first!');
      return;
    }
    if (selectedTool !== 'scrubber') {
      audioEngine.play('buzz');
      setStatusMsg('Select the Spring Scrubber tool first!');
      return;
    }
    audioEngine.play('spark');
    setFaultCleaned(true);
    setStatusMsg('Spring cleaned! Now place both 1.5V AA cells opposite ways.');
    setSelectedTool('cell');
  };

  const handlePlaceCell = (bayIndex: 0 | 1, orientation: 'neg_left' | 'pos_left') => {
    audioEngine.unlock();
    if (!coverRemoved) {
      audioEngine.play('buzz');
      setStatusMsg('Slide off the remote back cover first.');
      return;
    }
    const expected = bayIndex === 0 ? 'neg_left' : 'pos_left';
    if (orientation !== expected) {
      audioEngine.play('buzz');
      setRattleBay(bayIndex);
      setStatusMsg(duelEn.rounds.r1.polarityBounce);
      setTimeout(() => setRattleBay(null), 460);
      return;
    }
    audioEngine.play('snap');
    if (bayIndex === 0) setBay0(orientation);
    else setBay1(orientation);
    setStatusMsg('Cell locked in! Check the alternating (+) and (−) direction.');
  };

  const handleIrComplete = () => {
    if (!readyForBonus || !morphed || finished) return;
    audioEngine.unlock();
    setIrHolding(true);
    audioEngine.play('success');
    setFinished(true);
    const elapsed = Date.now() - startMs;
    setTimeout(() => onFinish(elapsed), 550);
  };

  const coverOffsetX = (coverPct / 100) * 320;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Main Interactive Canvas (~72%) */}
      <section className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="text-xs font-mono font-semibold text-copper">{duelEn.rounds.r1.label}</div>
            <h2 className="text-lg sm:text-xl font-bold text-ink">{duelEn.rounds.r1.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            {opponentFinishedAtMs !== null && (
              <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                {opponentName} finished! (10s grace)
              </span>
            )}
            <span
              className={`font-mono text-sm font-bold px-3 py-1 rounded-lg border ${
                timeLeftSec <= 10
                  ? 'bg-rose-50 border-rose-200 text-fault'
                  : 'bg-slate-50 border-slate-200 text-ink'
              }`}
            >
              {timeLeftSec}s
            </span>
          </div>
        </div>

        {/* Fault / feedback banner (always icon + text) */}
        <div
          className={`rounded-xl px-3.5 py-2.5 border text-xs sm:text-sm flex items-center gap-2 ${
            finished
              ? 'bg-teal-50 border-teal-200 text-teal-900 font-semibold'
              : statusMsg?.includes('Wrong') || statusMsg?.includes('first')
              ? 'bg-rose-50 border-rose-200 text-rose-900 font-medium'
              : !faultCleaned && coverRemoved
              ? 'bg-amber-50 border-amber-200 text-amber-950 font-medium'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          {finished ? (
            <CheckCircle2 className="w-4 h-4 text-verified shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-copper shrink-0" />
          )}
          <span>
            {finished
              ? duelEn.rounds.r1.irSeen
              : statusMsg ??
                (coverRemoved && !faultCleaned
                  ? `${duelEn.rounds.r1.faultSpringTitle} ${duelEn.rounds.r1.faultSpringSub}`
                  : duelEn.rounds.r1.scoreNote)}
          </span>
        </div>

        {/* Graph-Paper Diagram Canvas */}
        <div className="blueprint-grid rounded-xl border border-slate-200 p-3 sm:p-5 touch-drag-none">
          {!morphed ? (
            <svg viewBox="0 0 640 280" className="w-full h-auto max-h-[310px]">
              {/* Remote body shell */}
              <rect x="60" y="34" width="490" height="212" rx="28" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.8" />
              {/* Front IR emitter tip */}
              <circle
                cx="558"
                cy="140"
                r="14"
                fill={irHolding ? '#DDD6FE' : '#E2E8F0'}
                stroke={irHolding ? '#7C3AED' : '#1E293B'}
                strokeWidth="2.2"
              />
              {irHolding && (
                <>
                  <circle cx="558" cy="140" r="28" fill="#C4B5FD" opacity="0.55" className="animate-soft-pulse" />
                  <circle cx="558" cy="140" r="7" fill="#FFFFFF" />
                </>
              )}
              <text x="582" y="144" fill="#64748B" fontSize="11" fontFamily="JetBrains Mono, monospace">
                IR
              </text>

              {/* Recessed Battery Compartment */}
              <rect x="112" y="64" width="380" height="152" rx="14" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />

              {/* Internal copper zigzag bridge connecting Bay 0 (+) right to Bay 1 (−) right */}
              <path
                d="M472 106 L484 106 L484 176 L472 176"
                fill="none"
                stroke={cellsValid && faultCleaned ? '#D97706' : '#64748B'}
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {cellsValid && faultCleaned && (
                <path
                  d="M472 106 L484 106 L484 176 L472 176"
                  fill="none"
                  stroke="#FEF08A"
                  strokeWidth="2.5"
                  strokeDasharray="5 10"
                  className="animate-current"
                />
              )}

              {/* === BAY 0 (Top): Spring (-) LEFT, Flat Tab (+) RIGHT === */}
              <g className={rattleBay === 0 ? 'animate-rattle' : ''}>
                <rect x="148" y="80" width="308" height="52" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
                {/* Coiled spring left */}
                <g
                  className={fault.bayIndex === 0 && !faultCleaned ? 'cursor-pointer' : ''}
                  onClick={fault.bayIndex === 0 && !faultCleaned ? handleCleanFault : undefined}
                >
                  <polyline
                    points="126,106 134,92 140,120 146,92 152,120 158,106"
                    fill="none"
                    stroke={fault.bayIndex === 0 && !faultCleaned ? '#16A34A' : '#475569'}
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  {fault.bayIndex === 0 && !faultCleaned && (
                    <circle cx="140" cy="106" r="18" fill="none" stroke="#EF4444" strokeWidth="2.2" strokeDasharray="4 3" />
                  )}
                </g>
                {/* Flat tab right */}
                <rect x="458" y="92" width="12" height="28" rx="2" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.8" />
                <text x="128" y="76" fill="#1E293B" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">− SPRING</text>
                <text x="415" y="76" fill="#D97706" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">+ TAB</text>

                {bay0 === 'neg_left' ? (
                  <g>
                    <rect x="164" y="86" width="280" height="40" rx="6" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.2" />
                    <rect x="164" y="86" width="70" height="40" rx="5" fill="#1E293B" />
                    <text x="199" y="112" fill="#FFFFFF" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">−</text>
                    <text x="304" y="111" fill="#1E293B" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">1.5V AA</text>
                    <text x="416" y="112" fill="#1E293B" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">+</text>
                  </g>
                ) : (
                  <text x="302" y="111" fill="#94A3B8" fontSize="12" textAnchor="middle" fontFamily="sans-serif">
                    Empty Top Bay (− left, + right)
                  </text>
                )}
              </g>

              {/* === BAY 1 (Bottom): Flat Tab (+) LEFT, Spring (-) RIGHT === */}
              <g className={rattleBay === 1 ? 'animate-rattle' : ''}>
                <rect x="148" y="150" width="308" height="52" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
                {/* Flat tab left */}
                <rect x="134" y="162" width="12" height="28" rx="2" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.8" />
                {/* Coiled spring right */}
                <g
                  className={fault.bayIndex === 1 && !faultCleaned ? 'cursor-pointer' : ''}
                  onClick={fault.bayIndex === 1 && !faultCleaned ? handleCleanFault : undefined}
                >
                  <polyline
                    points="448,176 454,162 460,190 466,162 472,190 480,176"
                    fill="none"
                    stroke={fault.bayIndex === 1 && !faultCleaned ? '#16A34A' : '#475569'}
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  {fault.bayIndex === 1 && !faultCleaned && (
                    <circle cx="464" cy="176" r="18" fill="none" stroke="#EF4444" strokeWidth="2.2" strokeDasharray="4 3" />
                  )}
                </g>
                <text x="128" y="213" fill="#D97706" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">+ TAB</text>
                <text x="415" y="213" fill="#1E293B" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">− SPRING</text>

                {bay1 === 'pos_left' ? (
                  <g>
                    <rect x="164" y="156" width="280" height="40" rx="6" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.2" />
                    <rect x="374" y="156" width="70" height="40" rx="5" fill="#1E293B" />
                    <text x="199" y="182" fill="#1E293B" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">+</text>
                    <text x="304" y="181" fill="#1E293B" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">1.5V AA</text>
                    <text x="409" y="182" fill="#FFFFFF" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">−</text>
                  </g>
                ) : (
                  <text x="302" y="181" fill="#94A3B8" fontSize="12" textAnchor="middle" fontFamily="sans-serif">
                    Empty Bottom Bay (+ left, − right)
                  </text>
                )}
              </g>

              {/* Sliding Back Cover Overlay */}
              {coverPct < 100 && (
                <g transform={`translate(${coverOffsetX}, 0)`} opacity={Math.max(0.1, 1 - coverPct / 110)}>
                  <rect x="108" y="60" width="388" height="160" rx="14" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
                  <line x1="150" y1="130" x2="210" y2="130" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                  <line x1="150" y1="142" x2="210" y2="142" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                  <text x="320" y="144" fill="#F8FAFC" fontSize="14" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">
                    SLIDE COVER OFF →
                  </text>
                </g>
              )}
            </svg>
          ) : (
            /* Schematic Auto-Morph View: Flat NCERT Battery Symbol */
            <div className="py-8 flex flex-col items-center gap-4">
              <div className="text-xs font-semibold text-verified">
                Schematic Auto-Morph: Zigzag bay = 2 cells in series (3.0V)!
              </div>
              <svg viewBox="0 0 420 110" className="w-full max-w-md h-auto">
                <line x1="20" y1="55" x2="115" y2="55" stroke="#1E293B" strokeWidth="3.5" />
                <line x1="115" y1="22" x2="115" y2="88" stroke="#1E293B" strokeWidth="3.5" />
                <line x1="140" y1="38" x2="140" y2="72" stroke="#1E293B" strokeWidth="7" />
                <line x1="140" y1="55" x2="245" y2="55" stroke="#D97706" strokeWidth="3" strokeDasharray="6 6" className="animate-current" />
                <line x1="245" y1="22" x2="245" y2="88" stroke="#1E293B" strokeWidth="3.5" />
                <line x1="270" y1="38" x2="270" y2="72" stroke="#1E293B" strokeWidth="7" />
                <line x1="270" y1="55" x2="365" y2="55" stroke="#1E293B" strokeWidth="3.5" />
                <circle
                  cx="382"
                  cy="55"
                  r="18"
                  fill={irHolding ? '#DDD6FE' : '#F8FAFC'}
                  stroke={irHolding ? '#7C3AED' : '#1E293B'}
                  strokeWidth="2.8"
                />
                <text x="102" y="18" fill="#D97706" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
                <text x="280" y="18" fill="#1E293B" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">−</text>
                <text x="382" y="60" fill={irHolding ? '#6D28D9' : '#64748B'} fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">IR</text>
              </svg>
            </div>
          )}
        </div>

        {/* Cover slider + bonus controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-ink">
              <span>{duelEn.rounds.r1.coverLabel}</span>
              <span className="font-mono text-verified">{coverPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={coverPct}
              onChange={(e) => setCoverPct(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
              aria-label="Slide remote back cover"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
            {!morphed ? (
              <button
                type="button"
                disabled={!readyForBonus}
                onClick={() => {
                  audioEngine.play('morph');
                  setMorphed(true);
                }}
                className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-xl text-xs sm:text-sm font-semibold transition ${
                  readyForBonus
                    ? 'bg-ink hover:bg-slate-800 text-white'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Layers className="w-4 h-4" />
                {duelEn.rounds.r1.morphBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleIrComplete}
                disabled={finished}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-verified hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold transition"
              >
                <Camera className="w-4 h-4" />
                <Power className="w-4 h-4" />
                {duelEn.rounds.r1.irCameraBtn}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Compact Tools Dock (~28%) */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-3">
        {hintOpen && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed">
            <strong>Hint:</strong> {duelEn.rounds.r1.hint}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Tools</div>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.play('click');
                setSelectedTool('scrubber');
              }}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                selectedTool === 'scrubber'
                  ? 'border-verified bg-teal-50 text-verified'
                  : 'border-slate-200 bg-slate-50 text-ink'
              }`}
            >
              <Wrench className="w-4 h-4" />
              {duelEn.rounds.r1.scrubberTool}
            </button>
            <button
              type="button"
              onClick={handleCleanFault}
              disabled={faultCleaned || !coverRemoved}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                faultCleaned
                  ? 'border-teal-200 bg-teal-50 text-verified'
                  : 'border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 disabled:opacity-40'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              {faultCleaned ? 'Spring Clean ✓' : 'Scrub Corroded Spring'}
            </button>
          </div>
        </div>

        {/* Cell Placement Buttons (touch & keyboard accessible) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Place 1.5V AA Cells
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-ink">Top Bay (− left, + right)</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={bay0 === 'neg_left'}
                onClick={() => handlePlaceCell(0, 'neg_left')}
                className="min-h-[44px] px-2 rounded-lg border border-slate-300 bg-white hover:border-verified text-[11px] font-mono font-bold text-ink disabled:bg-teal-50 disabled:text-verified"
              >
                − [AA] +
              </button>
              <button
                type="button"
                disabled={bay0 === 'neg_left'}
                onClick={() => handlePlaceCell(0, 'pos_left')}
                className="min-h-[44px] px-2 rounded-lg border border-slate-300 bg-white hover:border-fault text-[11px] font-mono font-bold text-ink disabled:opacity-40 inline-flex items-center justify-center gap-1"
              >
                <RotateCw className="w-3 h-3" /> + [AA] −
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold text-ink">Bottom Bay (+ left, − right)</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={bay1 === 'pos_left'}
                onClick={() => handlePlaceCell(1, 'pos_left')}
                className="min-h-[44px] px-2 rounded-lg border border-slate-300 bg-white hover:border-verified text-[11px] font-mono font-bold text-ink disabled:bg-teal-50 disabled:text-verified"
              >
                + [AA] −
              </button>
              <button
                type="button"
                disabled={bay1 === 'pos_left'}
                onClick={() => handlePlaceCell(1, 'neg_left')}
                className="min-h-[44px] px-2 rounded-lg border border-slate-300 bg-white hover:border-fault text-[11px] font-mono font-bold text-ink disabled:opacity-40 inline-flex items-center justify-center gap-1"
              >
                <RotateCw className="w-3 h-3" /> − [AA] +
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
