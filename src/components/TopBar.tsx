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
    <header className="no-print sticky top-0 z-40 w-full bg-white border-b border-slate-200">
      <div className="max-w-[1400px] mx-auto h-14 px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Back arrow (when inside a page/game) + Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-800 transition shrink-0"
              aria-label={backLabel}
              title={backLabel}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{backLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="inline-flex items-center gap-2 shrink-0"
          >
            <MedhaVatikaLogo className="w-7 h-7 sm:w-8 sm:h-8" />
            <span className="text-sm sm:text-base font-bold text-slate-900 truncate">
              Medha Vatika
            </span>
          </button>
        </div>

        {/* Center Navigation Tabs (tablet & laptop >= md) */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-5 lg:gap-7 h-full">
          {MENU_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative h-full px-1 inline-flex items-center text-sm font-medium transition whitespace-nowrap ${
                  isActive ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-verified rounded-t" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSheet}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition"
            title={dict.app.cheatSheet}
          >
            <BookOpen className="w-3.5 h-3.5 text-verified" />
            <span className="hidden lg:inline">Notes</span>
            <span className="font-mono text-[11px] text-slate-500">({noteCount})</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`p-1.5 rounded-lg border transition ${
              muted
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            aria-label={muted ? dict.app.unmute : dict.app.mute}
            title={muted ? dict.app.unmute : dict.app.mute}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleBlinker}
            className={`hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border text-xs font-medium transition ${
              blinkerOpen
                ? 'border-amber-400 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            title="Hint"
          >
            <BlinkerIcon active={blinkerOpen} className="w-4 h-4" />
            <span className="hidden lg:inline">Hint</span>
          </button>

          <button
            type="button"
            onClick={onOpenLab}
            className="px-3.5 sm:px-4 py-1.5 rounded-full bg-verified hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold transition whitespace-nowrap"
          >
            Open Lab
          </button>
        </div>
      </div>

      {/* Mobile Navigation Tabs (< md) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-slate-200 bg-slate-50 px-2 py-1.5 flex items-center gap-1 overflow-x-auto"
      >
        {MENU_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex-1 min-w-fit px-3 py-1.5 rounded-md text-xs font-medium transition whitespace-nowrap ${
                isActive
                  ? 'bg-white text-slate-900 font-semibold border border-slate-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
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
