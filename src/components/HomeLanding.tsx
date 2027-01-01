import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Play, Swords } from 'lucide-react';
import { HeroCircuitDiagram, TopicTileArt } from './MedhaBrandSvgs';
import { audioEngine } from '../engine/audioEngine';
import type { Dict } from '../data/missions';

interface HomeLandingProps {
  dict: Dict;
  completedMissions: number[];
  onEnterLab: () => void;
  onOpenMission: (id: number) => void;
  onOpenIntro?: () => void;
  onOpenDuel?: () => void;
}

const CHAPTER_SPREADS = [
  { id: 1, sec: '3.1', title: 'Torchlight', sub: 'X-ray inside & switch' },
  { id: 2, sec: '3.2.1–2', title: 'Cell & Battery', sub: 'Series + to − stack' },
  { id: 3, sec: '3.2.3–4', title: 'Lamp vs. LED', sub: 'Filament & polarity' },
  { id: 4, sec: '3.2.5–6', title: 'Circuit & Switch', sub: 'Faults & DIY pin' },
  { id: 5, sec: '3.3', title: 'Circuit Diagrams', sub: 'Table 3.2 symbols' },
  { id: 6, sec: '3.4', title: 'Conductors', sub: 'Table 3.3 tester' },
];

export const HomeLanding: React.FC<HomeLandingProps> = ({
  dict,
  completedMissions,
  onEnterLab,
  onOpenMission,
  onOpenIntro,
  onOpenDuel,
}) => {
  const [heroSwitchClosed, setHeroSwitchClosed] = useState(true);

  return (
    <div className="animate-page-enter w-full max-w-[1400px] mx-auto px-3 sm:px-5 py-4 md:py-6 space-y-5">
      {/* Signature MedhāVatika Lesson Banner */}
      <div className="mv-lesson-banner rounded-2xl px-5 sm:px-7 py-3.5 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center font-display font-extrabold text-base">
            3
          </span>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
              NCERT Grade 7 · Science (Curiosity) · Chapter 3
            </div>
            <div className="text-sm sm:text-base font-bold leading-snug">
              Electricity: Circuits and Their Components
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25">
            {completedMissions.length}/6 Activities Completed
          </span>
        </div>
      </div>

      {/* Luminous Watercolor Storybook Cover Card */}
      <section className="rounded-3xl border border-mv-border overflow-hidden shadow-sm relative bg-[#f9faf5]">
        {/* Hand-painted watercolor Cover Hero background */}
        <img
          src="./images/cover-hero.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(250,251,247,0.88) 0%, rgba(250,251,247,0.72) 48%, rgba(255,255,255,0.62) 100%)',
          }}
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 min-h-[410px]">
          {/* Left Hero Copy */}
          <div className="lg:col-span-5 px-6 sm:px-9 md:px-11 py-8 md:py-12 flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-mv-border text-mv-forest text-xs font-bold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-mv-emerald animate-pulse" />
              MedhaLab™ Interactive Chapter
            </span>

            <h1 className="mt-5 text-3xl sm:text-4xl md:text-[42px] font-extrabold text-mv-navy leading-[1.12] tracking-tight">
              Electricity: Circuits &amp; Components
            </h1>

            <p className="mt-3 text-sm sm:text-base text-mv-slate leading-relaxed max-w-md">
              From the <strong>Bhakra Nangal Dam</strong> to a glowing LED inside a torch—explore how circuits work through hands-on labs, live simulations, and 1v1 duels.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.play('chime');
                  if (onOpenIntro) onOpenIntro();
                  else onEnterLab();
                }}
                className="mv-pill-active inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold hover:brightness-105 transition"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Chapter
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.play('click');
                  onEnterLab();
                }}
                className="mv-pill-glass inline-flex items-center gap-1.5 px-5 py-3 rounded-full text-sm font-bold"
              >
                Open Simulations
                <ArrowRight className="w-4 h-4 text-mv-forest" />
              </button>

              {onOpenDuel && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.play('click');
                    onOpenDuel();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-bold transition"
                >
                  <Swords className="w-3.5 h-3.5 text-mv-amber" />
                  1v1 Circuit Duel
                </button>
              )}
            </div>

            <div className="mt-5 text-xs text-mv-muted">
              {dict.app.subtitle} · Zero login required
            </div>
          </div>

          {/* Right Live Interactive Dual Schematic + Corkboard LED Circuit */}
          <div className="lg:col-span-7 border-t lg:border-t-0 lg:border-l border-mv-border/80 bg-white/75 backdrop-blur-xs px-4 sm:px-8 py-6 flex flex-col items-center justify-center">
            <HeroCircuitDiagram
              isClosed={heroSwitchClosed}
              onToggle={() => setHeroSwitchClosed((v) => !v)}
            />
          </div>
        </div>
      </section>

      {/* 6 Animated NCERT Chapter Spread Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-bold text-mv-navy">
            Explore All 6 NCERT Syllabus Topics
          </h2>
          <span className="text-xs text-mv-muted">Tap any topic to open its hands-on lab</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CHAPTER_SPREADS.map((t, idx) => {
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
                style={{ animationDelay: `${idx * 55}ms` }}
                className={`animate-page-enter mv-pill-glass group text-left rounded-2xl p-3.5 flex flex-col justify-between gap-2 ${
                  done ? 'ring-2 ring-mv-emerald/35 border-mv-emerald' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-mv-lab text-mv-forest border border-mv-border">
                    {t.sec}
                  </span>
                  {done && <CheckCircle2 className="w-4 h-4 text-mv-forest shrink-0" />}
                </div>
                <div className="rounded-2xl bg-gradient-to-b from-[#f4faf6] to-[#fafaf7] border border-mv-border/60 flex items-center justify-center py-2.5 overflow-hidden">
                  <TopicTileArt id={t.id} />
                </div>
                <div>
                  <div className="text-xs font-bold text-mv-navy truncate">{t.title}</div>
                  <div className="text-[10.5px] text-mv-muted truncate">{t.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
