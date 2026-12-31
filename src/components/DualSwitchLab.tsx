import React, { useMemo, useState } from 'react';
import { Power, RotateCcw } from 'lucide-react';
import { solveCircuit } from '../engine/solveCircuit';
import { audioEngine } from '../engine/audioEngine';

/**
 * Interactive simulator for NCERT Grade 7 Chapter 3 Exercise Q6 (Fig. 3.18, p.38):
 * Two lamps L1 & L2 with two switches S1 (bypass/series lower path) and S2 (between L1 & L2).
 * Students toggle S1 and S2 to answer all 4 textbook cases visually!
 */
export const DualSwitchLab: React.FC = () => {
  const [s1On, setS1On] = useState(false);
  const [s2On, setS2On] = useState(true);

  // Model Fig. 3.18 faithfully:
  // Battery (+) -> L1 -> S2 -> L2 -> Battery (-)
  // S1 sits in the lower return branch connected across the circuit loop
  const result = useMemo(() => {
    const nodes = [
      { id: 'bat', kind: 'cell' as const, voltage: 3.0 },
      { id: 'L1', kind: 'bulb' as const },
      { id: 'L2', kind: 'bulb' as const },
      { id: 'S1', kind: 'switch' as const, closed: s1On },
      { id: 'S2', kind: 'switch' as const, closed: s2On },
    ];
    const edges = [
      { id: 'e1', from: { nodeId: 'bat', pinId: 'pos' }, to: { nodeId: 'L1', pinId: 'a' } },
      { id: 'e2', from: { nodeId: 'L1', pinId: 'b' }, to: { nodeId: 'S2', pinId: 'a' } },
      { id: 'e3', from: { nodeId: 'S2', pinId: 'b' }, to: { nodeId: 'L2', pinId: 'a' } },
      { id: 'e4', from: { nodeId: 'L2', pinId: 'b' }, to: { nodeId: 'bat', pinId: 'neg' } },
      // Switch S1 completes the outer path from L1 back to battery (-)
      { id: 'e5', from: { nodeId: 'L1', pinId: 'b' }, to: { nodeId: 'S1', pinId: 'a' } },
      { id: 'e6', from: { nodeId: 'S1', pinId: 'b' }, to: { nodeId: 'bat', pinId: 'neg' } },
    ];
    return solveCircuit(nodes, edges);
  }, [s1On, s2On]);

  const l1Lit = result.litBulbIds.includes('L1');
  const l2Lit = result.litBulbIds.includes('L2');

  return (
    <section className="bg-white border border-mv-border rounded-2xl p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-mono font-bold text-mv-amber">
            NCERT EXERCISE Q6 · FIG. 3.18 · PAGE 38
          </div>
          <h2 className="text-lg font-bold text-mv-navy">
            Dual-Switch Lab (S₁ &amp; S₂ with Lamps L₁ &amp; L₂)
          </h2>
          <p className="text-xs text-mv-slate">
            Toggle both switches to verify which lamp(s) glow in all 4 textbook combinations!
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.play('click');
            setS1On(false);
            setS2On(false);
          }}
          className="mv-pill-glass inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-8 blueprint-grid rounded-xl border border-mv-border p-3">
          <svg viewBox="0 0 540 200" className="w-full h-auto max-h-[210px]">
            {/* Outer loop */}
            <path d="M80 155 V45 H460 V155 H80" fill="none" stroke="#0e2433" strokeWidth="2.8" />
            {/* S1 middle branch */}
            <path d="M270 45 V155" fill="none" stroke={s1On ? '#10552d' : '#94a3b8'} strokeWidth="2.5" strokeDasharray={s1On ? undefined : '5 4'} />

            {/* Live animated current flow dots */}
            {l1Lit && (
              <path
                d="M80 155 V45 H270"
                fill="none"
                stroke="#d9911e"
                strokeWidth="3.5"
                strokeDasharray="6 14"
                className="animate-current"
              />
            )}
            {l2Lit && (
              <path
                d="M270 45 H460 V155"
                fill="none"
                stroke="#d9911e"
                strokeWidth="3.5"
                strokeDasharray="6 14"
                className="animate-current"
              />
            )}

            {/* Battery at bottom left */}
            <rect x="115" y="135" width="44" height="40" fill="#f6faf7" />
            <line x1="126" y1="138" x2="126" y2="172" stroke="#0e2433" strokeWidth="3" />
            <line x1="138" y1="146" x2="138" y2="164" stroke="#0e2433" strokeWidth="5.5" />
            <text x="116" y="132" fill="#d9911e" fontSize="12" fontWeight="700">+</text>

            {/* Lamp L1 */}
            {l1Lit && <circle cx="170" cy="45" r="32" fill="#f4c95d" fillOpacity="0.45" className="animate-soft-pulse" />}
            <circle cx="170" cy="45" r="20" fill={l1Lit ? '#fef08a' : '#ffffff'} stroke="#0e2433" strokeWidth="2.6" />
            <line x1="156" y1="31" x2="184" y2="59" stroke="#0e2433" strokeWidth="2" />
            <line x1="184" y1="31" x2="156" y2="59" stroke="#0e2433" strokeWidth="2" />
            <text x="170" y="18" fill="#0e2433" fontSize="12" fontWeight="700" textAnchor="middle">L₁ {l1Lit ? '(ON)' : '(OFF)'}</text>

            {/* Switch S2 (clickable) */}
            <g
              className="cursor-pointer"
              onClick={() => {
                audioEngine.play('click');
                setS2On((v) => !v);
              }}
            >
              <rect x="302" y="25" width="60" height="40" fill="#f6faf7" />
              <circle cx="310" cy="45" r="4.5" fill="#fff" stroke="#0e2433" strokeWidth="2.2" />
              <circle cx="354" cy="45" r="4.5" fill="#fff" stroke="#0e2433" strokeWidth="2.2" />
              <line
                x1="314"
                y1="44"
                x2={s2On ? 350 : 346}
                y2={s2On ? 45 : 27}
                stroke={s2On ? '#10552d' : '#c94e4e'}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <text x="332" y="18" fill="#0e2433" fontSize="12" fontWeight="700" textAnchor="middle">S₂</text>
            </g>

            {/* Lamp L2 */}
            {l2Lit && <circle cx="408" cy="45" r="32" fill="#f4c95d" fillOpacity="0.45" className="animate-soft-pulse" />}
            <circle cx="408" cy="45" r="20" fill={l2Lit ? '#fef08a' : '#ffffff'} stroke="#0e2433" strokeWidth="2.6" />
            <line x1="394" y1="31" x2="422" y2="59" stroke="#0e2433" strokeWidth="2" />
            <line x1="422" y1="31" x2="394" y2="59" stroke="#0e2433" strokeWidth="2" />
            <text x="408" y="18" fill="#0e2433" fontSize="12" fontWeight="700" textAnchor="middle">L₂ {l2Lit ? '(ON)' : '(OFF)'}</text>

            {/* Switch S1 (clickable on middle branch) */}
            <g
              className="cursor-pointer"
              onClick={() => {
                audioEngine.play('click');
                setS1On((v) => !v);
              }}
            >
              <rect x="250" y="75" width="40" height="54" fill="#f6faf7" />
              <circle cx="270" cy="82" r="4.5" fill="#fff" stroke="#0e2433" strokeWidth="2.2" />
              <circle cx="270" cy="122" r="4.5" fill="#fff" stroke="#0e2433" strokeWidth="2.2" />
              <line
                x1="270"
                y1="86"
                x2={s1On ? 270 : 288}
                y2={s1On ? 118 : 114}
                stroke={s1On ? '#10552d' : '#c94e4e'}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <text x="242" y="106" fill="#0e2433" fontSize="12" fontWeight="700" textAnchor="end">S₁</text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.play('click');
              setS1On((v) => !v);
            }}
            className={`w-full py-2.5 px-4 rounded-xl text-sm font-bold inline-flex items-center justify-between transition ${
              s1On ? 'mv-pill-active' : 'mv-pill-glass'
            }`}
          >
            <span className="inline-flex items-center gap-2"><Power className="w-4 h-4" /> Switch S₁</span>
            <span>{s1On ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.play('click');
              setS2On((v) => !v);
            }}
            className={`w-full py-2.5 px-4 rounded-xl text-sm font-bold inline-flex items-center justify-between transition ${
              s2On ? 'mv-pill-active' : 'mv-pill-glass'
            }`}
          >
            <span className="inline-flex items-center gap-2"><Power className="w-4 h-4" /> Switch S₂</span>
            <span>{s2On ? 'ON' : 'OFF'}</span>
          </button>

          <div className="rounded-xl bg-mv-lab border border-mv-border p-3 text-xs text-mv-ink leading-relaxed">
            <strong>Observation:</strong>{' '}
            {l1Lit && l2Lit
              ? 'Both L₁ and L₂ glow!'
              : l1Lit
              ? 'Only L₁ glows (path completes through S₁!).'
              : 'Neither lamp glows — open circuit!'}
          </div>
        </div>
      </div>
    </section>
  );
};
