import React from 'react';
import { audioEngine } from '../engine/audioEngine';

export const MedhaVatikaLogo: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
    {/* Stylized leaf with embedded PCB circuit traces */}
    <path
      d="M8 31 C7 18, 16 7, 32 7 C33 22, 22 32, 8 31 Z"
      fill="#F0FDFA"
      stroke="#1E293B"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M8 31 L27 12" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
    <path d="M16 23 L16 15" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M21 18 L28 18" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M14 25 L22 25" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="16" cy="14" r="1.9" fill="#0D9488" />
    <circle cx="28.5" cy="18" r="1.9" fill="#0D9488" />
    <circle cx="22.5" cy="25" r="1.9" fill="#0D9488" />
  </svg>
);

interface HeroDiagramProps {
  isClosed: boolean;
  onToggle: () => void;
}

/**
 * Interactive dual-layer Hero Diagram matching the user's Medha Vatika blueprint UI reference:
 * Left side: NCERT schematic diagram (cell, lamp, switch).
 * Right side: Real-world dry cell + alligator clips + glowing green LED + kraft corkboard safety-pin switch.
 * Clicking the switch toggles the entire circuit live with Web Audio feedback!
 */
export const HeroCircuitDiagram: React.FC<HeroDiagramProps> = ({ isClosed, onToggle }) => {
  const handleToggle = () => {
    audioEngine.unlock();
    audioEngine.play(isClosed ? 'click' : 'chime');
    onToggle();
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      <svg
        viewBox="0 0 560 360"
        className="w-full h-auto max-w-[560px] select-none"
        role="img"
        aria-label="Interactive split schematic and real-world LED circuit diagram"
      >
        <defs>
          <radialGradient id="heroLedGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.65" />
            <stop offset="60%" stopColor="#86EFAC" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#4ADE80" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heroBulbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle technical dashed callout leaders */}
        <path d="M180 68 L205 40 L265 40" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" fill="none" />
        <circle cx="265" cy="40" r="2.2" fill="#94A3B8" />
        <path d="M250 185 L156 185 L156 262" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" fill="none" />
        <circle cx="156" cy="262" r="2.2" fill="#94A3B8" />
        <path d="M402 296 L450 296 L462 276" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" fill="none" />

        {/* === LEFT: NCERT SCHEMATIC LOOP === */}
        {/* Outer schematic rectangle wires */}
        <path
          d="M52 146 V82 H152 M200 82 H260 V132 M260 220 V278 H190 M136 278 H52 V176"
          fill="none"
          stroke={isClosed ? '#0D9488' : '#334155'}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {isClosed && (
          <path
            d="M52 146 V82 H260 V278 H52 V176"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.4"
            strokeDasharray="6 14"
            className="animate-current"
          />
        )}

        {/* Schematic Battery symbol */}
        <line x1="36" y1="146" x2="68" y2="146" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="42" y1="156" x2="62" y2="156" stroke="#1E293B" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="36" y1="166" x2="68" y2="166" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="42" y1="176" x2="62" y2="176" stroke="#1E293B" strokeWidth="4.6" strokeLinecap="round" />
        <text x="74" y="140" fill="#1E293B" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>

        {/* Schematic Lamp (X inside circle) */}
        {isClosed && <circle cx="176" cy="82" r="32" fill="url(#heroBulbGlow)" className="animate-soft-pulse" />}
        <circle
          cx="176"
          cy="82"
          r="24"
          fill={isClosed ? '#FEF08A' : '#FFFFFF'}
          stroke="#1E293B"
          strokeWidth="2.6"
        />
        <line x1="160" y1="66" x2="192" y2="98" stroke="#1E293B" strokeWidth="2.4" />
        <line x1="192" y1="66" x2="160" y2="98" stroke="#1E293B" strokeWidth="2.4" />

        {/* Schematic Switch (clickable) */}
        <g className="cursor-pointer" onClick={handleToggle}>
          <rect x="122" y="250" width="84" height="48" fill="transparent" />
          <circle cx="136" cy="278" r="5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="190" cy="278" r="5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <line
            x1="140"
            y1="276"
            x2={isClosed ? 186 : 178}
            y2={isClosed ? 278 : 254}
            stroke={isClosed ? '#0D9488' : '#1E293B'}
            strokeWidth="3.2"
            strokeLinecap="round"
            style={{ transition: 'all 180ms ease-out' }}
          />
        </g>

        {/* === RIGHT: REAL-WORLD HARDWARE === */}
        {/* Copper wires + curved paths connecting cell, LED, corkboard switch */}
        <path
          d="M276 112 C 304 112, 294 176, 336 168 L 354 152"
          fill="none"
          stroke="#D97706"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M276 112 C 304 112, 294 176, 336 168 L 354 152"
          fill="none"
          stroke="#FDE68A"
          strokeWidth="2"
          strokeDasharray="6 14"
          className={isClosed ? 'animate-current' : ''}
        />

        <path
          d="M402 150 C 446 166, 480 214, 444 240"
          fill="none"
          stroke="#D97706"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M402 150 C 446 166, 480 214, 444 240"
          fill="none"
          stroke="#FDE68A"
          strokeWidth="2"
          strokeDasharray="6 14"
          className={isClosed ? 'animate-current' : ''}
        />

        <path
          d="M342 260 C 296 296, 250 302, 260 236"
          fill="none"
          stroke="#D97706"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M342 260 C 296 296, 250 302, 260 236"
          fill="none"
          stroke="#FDE68A"
          strokeWidth="2"
          strokeDasharray="6 14"
          className={isClosed ? 'animate-current' : ''}
        />

        {/* Real Dry Cell (vertical) */}
        <g>
          <rect x="252" y="108" width="16" height="9" rx="2.5" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
          <rect x="241" y="117" width="38" height="106" rx="6" fill="#334155" stroke="#1E293B" strokeWidth="2.4" />
          <rect x="241" y="117" width="38" height="44" rx="5" fill="#EA8C3A" stroke="#1E293B" strokeWidth="2.4" />
          <text x="260" y="143" fill="#1E293B" fontSize="14" fontWeight="800" textAnchor="middle" fontFamily="JetBrains Mono, monospace">+</text>
          <text x="260" y="210" fill="#F8FAFC" fontSize="14" fontWeight="800" textAnchor="middle" fontFamily="JetBrains Mono, monospace">−</text>
        </g>

        {/* Orange alligator clip at top of cell */}
        <polygon points="271,115 294,105 298,118 273,121" fill="#F97316" stroke="#1E293B" strokeWidth="1.8" />
        {/* Orange alligator clip at bottom of cell */}
        <polygon points="254,221 267,221 268,244 252,244" fill="#F97316" stroke="#1E293B" strokeWidth="1.8" />

        {/* Real Green LED */}
        <g>
          {isClosed && (
            <>
              <circle cx="378" cy="100" r="46" fill="url(#heroLedGlow)" className="animate-soft-pulse" />
              {/* Radiating light arrows */}
              {[
                'M346 74 L334 62',
                'M378 58 L378 42',
                'M410 74 L422 62',
                'M420 100 L438 100',
                'M336 100 L318 100',
                'M410 124 L422 134',
                'M346 124 L334 134',
              ].map((d, idx) => (
                <path key={idx} d={d} stroke="#22C55E" strokeWidth="2.4" strokeLinecap="round" />
              ))}
            </>
          )}
          {/* Legs */}
          <line x1="369" y1="126" x2="369" y2="162" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <line x1="387" y1="126" x2="387" y2="152" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
          {/* Dome */}
          <path
            d="M358 122 V98 A20 20 0 0 1 398 98 V122 Z"
            fill={isClosed ? '#4ADE80' : '#BBF7D0'}
            stroke="#15803D"
            strokeWidth="2.4"
          />
          <rect x="353" y="121" width="50" height="7" rx="3" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          {/* Shine */}
          <path d="M366 104 A12 12 0 0 1 374 86" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8" />
        </g>

        {/* Alligator clips on LED legs */}
        <polygon points="342,158 367,145 369,154 348,167" fill="#EA8C3A" stroke="#1E293B" strokeWidth="1.8" />
        <polygon points="389,144 414,158 408,167 386,153" fill="#EA8C3A" stroke="#1E293B" strokeWidth="1.8" />

        {/* Kraft Corkboard + Safety-Pin Switch (Clickable!) */}
        <g className="cursor-pointer" onClick={handleToggle}>
          <rect
            x="336"
            y="214"
            width="124"
            height="72"
            rx="10"
            fill="#C9A276"
            stroke="#7C5332"
            strokeWidth="2.4"
          />
          {/* Subtle cork dots */}
          <circle cx="352" cy="230" r="1.5" fill="#9A6F48" />
          <circle cx="440" cy="234" r="1.5" fill="#9A6F48" />
          <circle cx="412" cy="272" r="1.5" fill="#9A6F48" />
          <circle cx="364" cy="274" r="1.5" fill="#9A6F48" />

          {/* Two top brass drawing pins + pivot pin */}
          <circle cx="355" cy="252" r="7.5" fill="#FACC15" stroke="#78350F" strokeWidth="2" />
          <circle cx="440" cy="238" r="7.5" fill="#FACC15" stroke="#78350F" strokeWidth="2" />
          <circle cx="394" cy="264" r="6" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />

          {/* Pivoting metallic safety pin */}
          <g
            style={{
              transformOrigin: '355px 252px',
              transform: isClosed ? 'rotate(-9deg)' : 'rotate(-26deg)',
              transition: 'transform 180ms ease-out',
            }}
          >
            <rect x="355" y="246" width="82" height="12" rx="6" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
            <line x1="364" y1="252" x2="428" y2="252" stroke="#64748B" strokeWidth="2" />
          </g>
        </g>
      </svg>

      {/* Subtle interactive pill hint below diagram */}
      <button
        type="button"
        onClick={handleToggle}
        className={`mt-1 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border transition shadow-sm ${
          isClosed
            ? 'bg-teal-50 border-verified text-verified'
            : 'bg-white border-slate-300 text-ink hover:border-copper'
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full ${isClosed ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}
        />
        {isClosed ? 'Switch ON — Live Current Flowing (Click to Open)' : 'Try It: Click the Switch to Power the LED!'}
      </button>
    </div>
  );
};

export const TopicTileArt: React.FC<{ id: number }> = ({ id }) => {
  switch (id) {
    case 1:
      // Torchlight cutaway
      return (
        <svg viewBox="0 0 120 62" className="w-28 h-14">
          <polygon points="86,16 116,4 116,58 86,46" fill="#FEF08A" opacity="0.7" />
          <rect x="10" y="20" width="60" height="24" rx="5" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
          <rect x="16" y="25" width="38" height="14" rx="2" fill="#475569" />
          <rect x="44" y="26" width="12" height="12" rx="1.5" fill="#F59E0B" />
          <polygon points="70,18 90,10 90,54 70,46" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="90" cy="32" rx="5" ry="21" fill="#FEF9C3" stroke="#1E293B" strokeWidth="1.8" />
        </svg>
      );
    case 2:
      // Dual battery cells in series (+ to -)
      return (
        <svg viewBox="0 0 120 62" className="w-28 h-14">
          <path d="M18 20 H102 V44 H18 Z" fill="none" stroke="#D97706" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="26" y="12" width="68" height="16" rx="3" fill="#334155" stroke="#1E293B" strokeWidth="1.8" />
          <rect x="26" y="12" width="22" height="16" rx="2" fill="#EA8C3A" stroke="#1E293B" strokeWidth="1.8" />
          <text x="37" y="24" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">+</text>
          <rect x="26" y="36" width="68" height="16" rx="3" fill="#334155" stroke="#1E293B" strokeWidth="1.8" />
          <rect x="72" y="36" width="22" height="16" rx="2" fill="#EA8C3A" stroke="#1E293B" strokeWidth="1.8" />
          <text x="83" y="48" fill="#1E293B" fontSize="11" fontWeight="800" textAnchor="middle">+</text>
        </svg>
      );
    case 3:
      // Glowing Green LED
      return (
        <svg viewBox="0 0 120 62" className="w-28 h-14">
          <circle cx="60" cy="24" r="22" fill="#4ADE80" fillOpacity="0.25" />
          <line x1="54" y1="36" x2="54" y2="58" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
          <line x1="66" y1="36" x2="66" y2="50" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
          <path d="M48 36 V22 A12 12 0 0 1 72 22 V36 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <rect x="44" y="34" width="32" height="4" rx="2" fill="#15803D" />
          <path d="M40 12 L32 6 M60 8 L60 1 M80 12 L88 6 M38 26 L28 28 M82 26 L92 28" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 4:
      // Corkboard + Safety pin switch
      return (
        <svg viewBox="0 0 120 62" className="w-28 h-14">
          <rect x="18" y="8" width="84" height="46" rx="7" fill="#C9A276" stroke="#7C5332" strokeWidth="2" />
          <circle cx="34" cy="34" r="5" fill="#FACC15" stroke="#78350F" strokeWidth="1.6" />
          <circle cx="86" cy="24" r="5" fill="#FACC15" stroke="#78350F" strokeWidth="1.6" />
          <line x1="36" y1="33" x2="84" y2="25" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
          <line x1="36" y1="33" x2="84" y2="25" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 5:
      // 4 crisp NCERT Symbols
      return (
        <svg viewBox="0 0 120 62" className="w-28 h-14">
          {/* Cell */}
          <line x1="12" y1="18" x2="26" y2="18" stroke="#1E293B" strokeWidth="2" />
          <line x1="26" y1="8" x2="26" y2="28" stroke="#1E293B" strokeWidth="2" />
          <line x1="32" y1="13" x2="32" y2="23" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="32" y1="18" x2="48" y2="18" stroke="#1E293B" strokeWidth="2" />
          {/* Battery */}
          <line x1="66" y1="18" x2="76" y2="18" stroke="#1E293B" strokeWidth="2" />
          <line x1="76" y1="9" x2="76" y2="27" stroke="#1E293B" strokeWidth="2" />
          <line x1="81" y1="13" x2="81" y2="23" stroke="#1E293B" strokeWidth="3" />
          <line x1="89" y1="9" x2="89" y2="27" stroke="#1E293B" strokeWidth="2" />
          <line x1="94" y1="13" x2="94" y2="23" stroke="#1E293B" strokeWidth="3" />
          <line x1="94" y1="18" x2="108" y2="18" stroke="#1E293B" strokeWidth="2" />
          {/* Lamp */}
          <line x1="12" y1="44" x2="22" y2="44" stroke="#1E293B" strokeWidth="2" />
          <circle cx="32" cy="44" r="9" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <line x1="26" y1="38" x2="38" y2="50" stroke="#1E293B" strokeWidth="1.6" />
          <line x1="38" y1="38" x2="26" y2="50" stroke="#1E293B" strokeWidth="1.6" />
          <line x1="41" y1="44" x2="50" y2="44" stroke="#1E293B" strokeWidth="2" />
          {/* Switch */}
          <line x1="66" y1="44" x2="76" y2="44" stroke="#1E293B" strokeWidth="2" />
          <circle cx="78" cy="44" r="3" fill="#FFF" stroke="#1E293B" strokeWidth="1.8" />
          <line x1="80" y1="42" x2="96" y2="34" stroke="#1E293B" strokeWidth="2" />
          <circle cx="98" cy="44" r="3" fill="#FFF" stroke="#1E293B" strokeWidth="1.8" />
          <line x1="101" y1="44" x2="109" y2="44" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    default:
      // Metal coin + alligator clips
      return (
        <svg viewBox="0 0 120 62" className="w-28 h-14">
          <line x1="10" y1="26" x2="48" y2="26" stroke="#D97706" strokeWidth="4" />
          <line x1="72" y1="26" x2="110" y2="26" stroke="#D97706" strokeWidth="4" />
          <circle cx="60" cy="26" r="14" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="60" cy="26" r="9" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
          <polygon points="16,46 46,42 46,50 16,52" fill="#334155" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="104,46 74,42 74,50 104,52" fill="#D97706" stroke="#1E293B" strokeWidth="1.5" />
        </svg>
      );
  }
};
