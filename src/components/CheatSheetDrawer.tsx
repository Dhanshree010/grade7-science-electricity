import React from 'react';
import { X, CheckCircle2, Zap } from 'lucide-react';
import {
  SymbolBattery,
  SymbolBulb,
  SymbolCell,
  SymbolLed,
  SymbolSwitch,
  SymbolWire,
} from './HardwareSvgs';
import type { TestedMaterialRow } from '../engine/progressStore';
import type { Dict } from '../data/missions';

interface CheatSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  dict: Dict;
  unlockedNotes: string[];
  testedMaterials: TestedMaterialRow[];
}

export const CheatSheetDrawer: React.FC<CheatSheetDrawerProps> = ({
  open,
  onClose,
  dict,
  unlockedNotes,
  testedMaterials,
}) => {
  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-900/35 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl border-l border-gridline flex flex-col">
        <div className="px-5 py-4 border-b border-gridline flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-ink flex items-center gap-2">
              <Zap className="w-4 h-4 text-copper" />
              {dict.app.cheatSheet}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{dict.app.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
            aria-label="Close Cheat Sheet"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Standard 6 NCERT Symbols */}
          <section>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              7 Standard NCERT Symbols (Table 3.2, Section 3.3)
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Electric Cell', sub: 'Long (+), short thick (−)', el: <SymbolCell /> },
                { label: 'Battery', sub: 'Cells in series (+ to −)', el: <SymbolBattery /> },
                { label: 'Electric Lamp', sub: 'Works either way', el: <SymbolBulb lit /> },
                { label: 'LED', sub: 'Triangle + light arrows', el: <SymbolLed lit /> },
                { label: 'Switch (ON)', sub: 'Closed gap', el: <SymbolSwitch closed /> },
                { label: 'Switch (OFF)', sub: 'Open gap', el: <SymbolSwitch closed={false} /> },
                { label: 'Connecting Wire', sub: 'Straight line', el: <SymbolWire /> },
              ].map((s) => (
                <div
                  key={s.label}
                  className="blueprint-grid rounded-xl border border-gridline p-2.5 flex flex-col items-center text-center"
                >
                  {s.el}
                  <div className="text-xs font-bold text-ink mt-1">{s.label}</div>
                  <div className="text-[10.5px] text-slate-500">{s.sub}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Unlocked Mission Rules */}
          <section>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Unlocked Key Rules ({unlockedNotes.length}/6)
            </h3>
            {unlockedNotes.length === 0 ? (
              <p className="text-sm text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4">
                Complete missions to pin discovered electricity rules right here.
              </p>
            ) : (
              <ul className="space-y-2">
                {unlockedNotes.map((note, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 bg-teal-50/70 border border-teal-200 rounded-xl p-3 text-sm text-teal-950"
                  >
                    <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Tested Conductors & Insulators Table */}
          <section>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Conductors vs. Insulators Log ({testedMaterials.length})
            </h3>
            {testedMaterials.length === 0 ? (
              <p className="text-sm text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4">
                Test everyday items in Mission 6 to populate your own lab table.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-gridline">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-gridline text-slate-600">
                    <tr>
                      <th className="text-left px-3 py-2 font-bold">Material</th>
                      <th className="text-left px-3 py-2 font-bold">Bulb</th>
                      <th className="text-left px-3 py-2 font-bold">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testedMaterials.map((row) => (
                      <tr key={row.id} className="border-b border-gridline last:border-b-0">
                        <td className="px-3 py-2 font-medium text-ink">{row.name}</td>
                        <td className="px-3 py-2 font-mono">
                          {row.actual === 'glow' ? 'GLOW' : 'DARK'}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10.5px] ${
                              row.classification === 'Conductor'
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {row.classification}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
};
