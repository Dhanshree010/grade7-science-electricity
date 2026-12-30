import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, PenTool } from 'lucide-react';
import duelEn from './i18n/en.json';
import { audioEngine } from '../engine/audioEngine';

interface TiebreakerProps {
  variant: 0 | 1;
  hintOpen: boolean;
  onResult: (correct: boolean) => void;
}

export const TiebreakerAudit: React.FC<TiebreakerProps> = ({ variant, hintOpen, onResult }) => {
  const [wrongHit, setWrongHit] = useState(false);

  const handleTap = (isMistake: boolean) => {
    audioEngine.unlock();
    if (isMistake) {
      audioEngine.play('success');
      onResult(true);
    } else {
      audioEngine.play('buzz');
      setWrongHit(true);
      setTimeout(() => setWrongHit(false), 600);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-fault">
            <PenTool className="w-3.5 h-3.5" />
            {duelEn.rounds.tiebreaker.label} · Sudden Death (+2 pts)
          </div>
          <h2 className="text-xl font-bold text-ink mt-1">{duelEn.rounds.tiebreaker.title}</h2>
          <p className="text-sm text-slate-600 mt-0.5">{duelEn.rounds.tiebreaker.sub}</p>
        </div>
      </div>

      {hintOpen && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950">
          <strong>Hint:</strong> {duelEn.rounds.tiebreaker.hint}
        </div>
      )}

      {wrongHit && (
        <div className="flex items-center gap-2 text-xs font-semibold text-fault bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          <AlertTriangle className="w-4 h-4" />
          That symbol is actually drawn correctly! Keep looking.
        </div>
      )}

      <div className="blueprint-grid rounded-xl border border-slate-200 p-4">
        <svg viewBox="0 0 600 220" className="w-full h-auto max-h-[260px]">
          {/* Outer wires */}
          <rect x="70" y="42" width="460" height="136" rx="6" fill="none" stroke="#1E293B" strokeWidth="3" />

          {/* Battery (top center) */}
          <g className="cursor-pointer" onClick={() => handleTap(variant === 0)}>
            <rect x="220" y="14" width="160" height="56" fill="#F8FAFC" />
            <line x1="220" y1="42" x2="262" y2="42" stroke="#1E293B" strokeWidth="3" />
            {variant === 0 ? (
              /* MISTAKE: - facing - (short thick next to short thick!) */
              <>
                <line x1="262" y1="22" x2="262" y2="62" stroke="#1E293B" strokeWidth="3" />
                <line x1="278" y1="30" x2="278" y2="54" stroke="#1E293B" strokeWidth="6" />
                <line x1="278" y1="42" x2="318" y2="42" stroke="#1E293B" strokeWidth="3" />
                <line x1="318" y1="30" x2="318" y2="54" stroke="#1E293B" strokeWidth="6" />
                <line x1="334" y1="22" x2="334" y2="62" stroke="#1E293B" strokeWidth="3" />
              </>
            ) : (
              /* Correct battery */
              <>
                <line x1="262" y1="22" x2="262" y2="62" stroke="#1E293B" strokeWidth="3" />
                <line x1="278" y1="30" x2="278" y2="54" stroke="#1E293B" strokeWidth="6" />
                <line x1="278" y1="42" x2="318" y2="42" stroke="#1E293B" strokeWidth="3" />
                <line x1="318" y1="22" x2="318" y2="62" stroke="#1E293B" strokeWidth="3" />
                <line x1="334" y1="30" x2="334" y2="54" stroke="#1E293B" strokeWidth="6" />
              </>
            )}
            <line x1="334" y1="42" x2="380" y2="42" stroke="#1E293B" strokeWidth="3" />
          </g>

          {/* Switch (bottom center) — always correct */}
          <g className="cursor-pointer" onClick={() => handleTap(false)}>
            <rect x="250" y="158" width="100" height="40" fill="#F8FAFC" />
            <circle cx="270" cy="178" r="5" fill="#FFF" stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="330" cy="178" r="5" fill="#FFF" stroke="#1E293B" strokeWidth="2.5" />
            <line x1="275" y1="178" x2="325" y2="178" stroke="#0D9488" strokeWidth="3" />
          </g>

          {/* LED (right) */}
          <g className="cursor-pointer" onClick={() => handleTap(variant === 1)}>
            <rect x="498" y="76" width="68" height="72" fill="#F8FAFC" />
            <polygon points="512,92 548,92 530,124" fill="#FFF" stroke="#1E293B" strokeWidth="3" />
            <line x1="510" y1="124" x2="550" y2="124" stroke="#1E293B" strokeWidth="3" />
            {variant === 0 && (
              /* Correct arrows */
              <>
                <path d="M554 98 L568 84 M560 84 L568 84 L568 92" stroke="#0D9488" strokeWidth="2.4" fill="none" />
                <path d="M554 114 L568 100 M560 100 L568 100 L568 108" stroke="#0D9488" strokeWidth="2.4" fill="none" />
              </>
            )}
          </g>

          {/* Lamp (left) — always correct */}
          <g className="cursor-pointer" onClick={() => handleTap(false)}>
            <circle cx="70" cy="110" r="22" fill="#FFF" stroke="#1E293B" strokeWidth="3" />
            <line x1="56" y1="96" x2="84" y2="124" stroke="#1E293B" strokeWidth="2.4" />
            <line x1="84" y1="96" x2="56" y2="124" stroke="#1E293B" strokeWidth="2.4" />
          </g>
        </svg>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <CheckCircle2 className="w-4 h-4 text-verified" />
        Tap directly on the Battery, Lamp, LED, or Switch symbol with the mistake!
      </div>
    </div>
  );
};
