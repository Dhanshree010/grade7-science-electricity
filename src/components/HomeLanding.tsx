import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { HeroCircuitDiagram, TopicTileArt } from './MedhaBrandSvgs';
import { audioEngine } from '../engine/audioEngine';
import type { Dict } from '../data/missions';

interface HomeLandingProps {
  dict: Dict;
  completedMissions: number[];
  onEnterLab: () => void;
  onOpenMission: (id: number) => void;
}

const TILES = [
  { id: 1, title: 'Torchlight', sub: 'X-Ray cutaway' },
  { id: 2, title: 'Battery', sub: 'Series + to −' },
  { id: 3, title: 'LED Polarity', sub: 'One-way glow' },
  { id: 4, title: 'Switches', sub: 'Corkboard SOS' },
  { id: 5, title: 'Symbols', sub: 'NCERT diagrams' },
  { id: 6, title: 'Conductors', sub: 'Glow or Dark?' },
];

export const HomeLanding: React.FC<HomeLandingProps> = ({
  dict,
  completedMissions,
  onEnterLab,
  onOpenMission,
}) => {
  const [heroSwitchClosed, setHeroSwitchClosed] = useState(true);

  return (
    <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-4 md:px-6 py-3 md:py-5">
      {/* Engineering Blueprint Frame */}
      <div className="relative bg-[#FAFAF9] border border-slate-300/80 rounded-2xl overflow-hidden shadow-sm">
        {/* Top Coordinate Ruler (desktop/tablet) */}
        <div className="hidden md:grid grid-cols-8 border-b border-slate-200/80 text-[10px] font-mono text-slate-400 bg-white/60">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="text-center py-1 border-r last:border-r-0 border-slate-200/50">
              {n}
            </div>
          ))}
        </div>

        {/* Side coordinate markers (lg+) */}
        <div className="hidden lg:flex flex-col justify-around items-center w-6 absolute left-0 top-6 bottom-6 border-r border-slate-200/60 text-[10px] font-mono text-slate-400 pointer-events-none select-none z-10">
          {['A', 'B', 'C', 'D'].map((r) => (
            <span key={r}>{r}</span>
          ))}
        </div>
        <div className="hidden lg:flex flex-col justify-around items-center w-6 absolute right-0 top-6 bottom-6 border-l border-slate-200/60 text-[10px] font-mono text-slate-400 pointer-events-none select-none z-10">
          {['A', 'B', 'C', 'D'].map((r) => (
            <span key={r}>{r}</span>
          ))}
        </div>

        {/* Main Hero Split: 50/50 on laptop, cleanly stacked on tablet/mobile */}
        <div className="lg:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px] md:min-h-[430px]">
            {/* Left Copy Column */}
            <div className="lg:col-span-5 px-5 sm:px-8 md:px-10 py-8 md:py-12 flex flex-col justify-center relative">
              {/* Decorative engineering crop marks */}
              <div className="hidden sm:block absolute top-10 right-6 w-12 h-12 border-t border-r border-slate-300/70 pointer-events-none" />

              <div className="inline-flex w-fit items-center px-3.5 py-1 rounded-full border border-verified/60 bg-teal-50/80 text-verified text-xs font-bold tracking-wide">
                NCERT Grade 7 • Chapter 3
              </div>

              <h1 className="mt-5 text-3xl sm:text-4xl md:text-[44px] font-extrabold text-ink leading-[1.08] tracking-tight">
                {dict.intro.title}
              </h1>

              <p className="mt-3 text-base sm:text-lg text-slate-600 font-medium">
                {dict.app.chapterLabel}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 relative">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.play('chime');
                    onEnterLab();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-copper hover:bg-amber-600 text-white font-extrabold text-sm md:text-base shadow-md shadow-amber-600/20 transition transform hover:-translate-y-0.5"
                >
                  Enter the Lab
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="hidden sm:block mt-4 ml-12 w-28 border-t border-dashed border-slate-300" />
            </div>

            {/* Right Interactive Graph-Paper Circuit Illustration */}
            <div className="lg:col-span-7 blueprint-grid border-t lg:border-t-0 lg:border-l border-slate-200/80 px-4 sm:px-8 py-6 md:py-8 flex items-center justify-center">
              <HeroCircuitDiagram
                isClosed={heroSwitchClosed}
                onToggle={() => setHeroSwitchClosed((v) => !v)}
              />
            </div>
          </div>

          {/* Bottom 6-Card Strip (1 row on desktop, 3×2 on tablet, 2×3 on mobile) */}
          <div className="border-t border-slate-200/80 bg-white/70 px-3 sm:px-5 md:px-6 py-4 md:py-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
              {TILES.map((t) => {
                const done = completedMissions.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      audioEngine.unlock();
                      audioEngine.play('click');
                      onOpenMission(t.id);
                    }}
                    className={`group text-left rounded-xl border bg-white p-3 transition flex flex-col justify-between gap-2 hover:shadow-md hover:-translate-y-0.5 ${
                      done
                        ? 'border-verified ring-1 ring-verified/20'
                        : 'border-slate-200 hover:border-copper'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-ink truncate">
                        <span className="font-mono text-slate-400 mr-1">
                          0{t.id}
                        </span>
                        {t.title}
                      </span>
                      {done && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-verified shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center justify-center py-1 group-hover:scale-105 transition-transform">
                      <TopicTileArt id={t.id} />
                    </div>
                    <span className="text-[10.5px] font-medium text-slate-500">
                      {t.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Coordinate Ruler (desktop/tablet) */}
        <div className="hidden md:grid grid-cols-8 border-t border-slate-200/80 text-[10px] font-mono text-slate-400 bg-white/60">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="text-center py-1 border-r last:border-r-0 border-slate-200/50">
              {n}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
