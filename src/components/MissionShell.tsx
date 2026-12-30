import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import { BlinkerIcon } from './HardwareSvgs';
import { audioEngine } from '../engine/audioEngine';
import type { Dict } from '../data/missions';

interface MissionShellProps {
  missionId: number;
  dict: Dict;
  isComplete: boolean;
  blinkerOpen: boolean;
  onBack?: () => void;
  onReset?: () => void;
  onDismissBlinker: () => void;
  onCompleteAndNext: () => void;
  nextLabel?: string;
  children: React.ReactNode;
  dockContent?: React.ReactNode;
  customCue?: string;
}

export const MissionShell: React.FC<MissionShellProps> = ({
  missionId,
  dict,
  isComplete,
  blinkerOpen,
  onBack,
  onReset,
  onDismissBlinker,
  onCompleteAndNext,
  nextLabel,
  children,
  dockContent,
  customCue,
}) => {
  const mKey = String(missionId) as '1' | '2' | '3' | '4' | '5' | '6';
  const meta = dict.missions[mKey];
  const cue = customCue ?? meta.cue;

  return (
    <div className="w-full max-w-[1400px] mx-auto px-3 sm:px-5 py-3 sm:py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Workspace */}
        <section className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          {/* Clean Header with Back & Reset */}
          <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">
                Activity {missionId} of 6 · {meta.subtopic} · {meta.time}
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {meta.title}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isComplete && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-verified text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Done
                </span>
              )}
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              )}
              {onReset && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.play('click');
                    onReset();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 text-xs font-medium text-slate-700 transition"
                  title="Reset this activity"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="p-3 sm:p-5 flex-1 min-h-[380px]">{children}</div>
        </section>

        {/* Side Guide Panel */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-3 lg:sticky lg:top-[72px]">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-500">Guide · Aarav &amp; Meera</span>
              <button
                type="button"
                onClick={() => audioEngine.speak(cue)}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-verified px-1.5 py-0.5 rounded hover:bg-slate-50 transition"
                title={dict.app.readAloud}
              >
                <Volume2 className="w-3.5 h-3.5" />
                Listen
              </button>
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{cue}</p>
          </div>

          {blinkerOpen && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <BlinkerIcon active className="w-4 h-4" />
                  Hint
                </span>
                <button
                  type="button"
                  onClick={onDismissBlinker}
                  className="text-xs text-amber-800 hover:underline"
                >
                  Close
                </button>
              </div>
              <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">{meta.hint}</p>
            </div>
          )}

          {dockContent}

          {isComplete && (
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 space-y-3">
              <div>
                <div className="text-xs font-semibold text-verified">What you learned</div>
                <p className="text-sm text-teal-950 mt-1 leading-snug">{meta.note}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('chime');
                  onCompleteAndNext();
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-verified hover:bg-teal-700 text-white font-semibold text-sm transition"
              >
                {nextLabel ?? (missionId < 6 ? `Next: Activity ${missionId + 1}` : 'Go to Summary')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
