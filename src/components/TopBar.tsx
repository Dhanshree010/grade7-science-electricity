import React from 'react';
import { ArrowLeft, Volume2, VolumeX, BookOpen } from 'lucide-react';
import { BlinkerIcon } from './HardwareSvgs';
import { MedhaVatikaLogo } from './MedhaBrandSvgs';
import type { Dict } from '../data/missions';

export type NavTab = 'home' | 'intro' | 'concepts' | 'simulations' | 'duel';

interface TopBarProps {
  dict: Dict;
  activeTab: NavTab;
  showBack: boolean;
  backLabel?: string;
  muted: boolean;
  noteCount: number;
  blinkerOpen: boolean;
  onBack: () => void;
  onSelectTab: (tab: NavTab) => void;
  onOpenLab: () => void;
  onToggleSheet: () => void;
  onToggleMute: () => void;
  onToggleBlinker: () => void;
}

const MENU_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'intro', label: 'Introduction' },
  { id: 'concepts', label: 'Concepts' },
  { id: 'simulations', label: 'Simulations' },
  { id: 'duel', label: '1v1 Duel' },
];

export const TopBar: React.FC<TopBarProps> = ({
  dict,
  activeTab,
  showBack,
  backLabel = 'Back',
  muted,
  noteCount,
  blinkerOpen,
  onBack,
  onSelectTab,
  onOpenLab,
  onToggleSheet,
  onToggleMute,
  onToggleBlinker,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-mv-border">
      <div className="max-w-[1400px] mx-auto h-[60px] px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Back arrow + MedhāVatika Brand */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              className="mv-pill-glass inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold shrink-0"
              aria-label={backLabel}
              title={backLabel}
            >
              <ArrowLeft className="w-4 h-4 text-mv-forest" />
              <span className="hidden sm:inline">{backLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="inline-flex items-center gap-2 shrink-0 group"
          >
            <MedhaVatikaLogo className="w-8 h-8 group-hover:scale-105 transition-transform" />
            <div className="text-left leading-tight">
              <span className="block text-sm sm:text-base font-extrabold text-mv-navy tracking-tight">
                MedhāVatika
              </span>
              <span className="hidden sm:block text-[10px] font-semibold text-mv-emerald tracking-wide">
                MedhaLab™ · Grade 7 Science
              </span>
            </div>
          </button>
        </div>

        {/* Center Navigation Pills (>= md) */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1.5">
          {MENU_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-semibold transition whitespace-nowrap ${
                  isActive
                    ? 'mv-pill-active'
                    : 'text-mv-slate hover:text-mv-forest hover:bg-mv-lab'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSheet}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-mv-border bg-mv-mist hover:border-mv-emerald text-xs font-semibold text-mv-ink transition"
            title={dict.app.cheatSheet}
          >
            <BookOpen className="w-3.5 h-3.5 text-mv-forest" />
            <span className="hidden lg:inline">Notes</span>
            <span className="font-mono text-[11px] text-mv-forest">{noteCount}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`p-2 rounded-full border transition ${
              muted
                ? 'border-rose-200 bg-rose-50 text-mv-coral'
                : 'border-mv-border bg-white text-mv-forest hover:bg-mv-lab'
            }`}
            aria-label={muted ? dict.app.unmute : dict.app.mute}
            title={muted ? dict.app.unmute : dict.app.mute}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleBlinker}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-xs font-semibold transition ${
              blinkerOpen
                ? 'border-mv-amber bg-amber-50 text-amber-900'
                : 'border-mv-border bg-white text-mv-slate hover:border-mv-amber'
            }`}
            title="Hint"
          >
            <BlinkerIcon active={blinkerOpen} className="w-4 h-4" />
            <span className="hidden lg:inline">Hint</span>
          </button>

          <button
            type="button"
            onClick={onOpenLab}
            className="mv-pill-active px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap hover:brightness-105 transition"
          >
            Open Lab
          </button>
        </div>
      </div>

      {/* Mobile Navigation Tabs (< md) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-mv-border bg-mv-mist px-2 py-1.5 flex items-center gap-1 overflow-x-auto"
      >
        {MENU_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex-1 min-w-fit px-3 py-1.5 rounded-full text-xs font-semibold transition whitespace-nowrap ${
                isActive
                  ? 'mv-pill-active'
                  : 'text-mv-slate bg-white border border-mv-border'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
