import React from 'react';

export const BlinkerIcon: React.FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
    <path
      d="M11 26h10M16 26v-5M16 21l-5-7"
      stroke="#1E293B"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 15c0-4 3.5-8 8-8l5 5-8 8-5-5Z"
      fill={active ? '#FACC15' : '#FEF3C7'}
      stroke="#1E293B"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {active && (
      <>
        <line x1="21" y1="16" x2="26" y2="21" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="23" y1="12" x2="28" y2="14" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="17" y1="19" x2="19" y2="24" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      </>
    )}
  </svg>
);

export const SymbolCell: React.FC<{ className?: string }> = ({ className = 'w-20 h-12' }) => (
  <svg viewBox="0 0 80 48" className={className} fill="none" aria-label="Electric cell symbol">
    <line x1="6" y1="24" x2="34" y2="24" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="34" y1="8" x2="34" y2="40" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="44" y1="16" x2="44" y2="32" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
    <line x1="44" y1="24" x2="74" y2="24" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
    <text x="24" y="13" fill="#D97706" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
    <text x="48" y="13" fill="#1E293B" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">−</text>
  </svg>
);

export const SymbolBattery: React.FC<{ className?: string }> = ({ className = 'w-24 h-12' }) => (
  <svg viewBox="0 0 100 48" className={className} fill="none" aria-label="Battery symbol">
    <line x1="4" y1="24" x2="26" y2="24" stroke="#1E293B" strokeWidth="2.8" />
    <line x1="26" y1="8" x2="26" y2="40" stroke="#1E293B" strokeWidth="2.5" />
    <line x1="36" y1="16" x2="36" y2="32" stroke="#1E293B" strokeWidth="5.2" />
    <line x1="36" y1="24" x2="58" y2="24" stroke="#1E293B" strokeWidth="2.2" strokeDasharray="4 3" />
    <line x1="58" y1="8" x2="58" y2="40" stroke="#1E293B" strokeWidth="2.5" />
    <line x1="68" y1="16" x2="68" y2="32" stroke="#1E293B" strokeWidth="5.2" />
    <line x1="68" y1="24" x2="96" y2="24" stroke="#1E293B" strokeWidth="2.8" />
    <text x="16" y="13" fill="#D97706" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
    <text x="72" y="13" fill="#1E293B" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">−</text>
  </svg>
);

export const SymbolBulb: React.FC<{ lit?: boolean; className?: string }> = ({
  lit = false,
  className = 'w-20 h-12',
}) => (
  <svg viewBox="0 0 80 48" className={className} fill="none" aria-label="Electric lamp symbol">
    <line x1="6" y1="28" x2="26" y2="28" stroke="#1E293B" strokeWidth="2.8" />
    <line x1="54" y1="28" x2="74" y2="28" stroke="#1E293B" strokeWidth="2.8" />
    <circle
      cx="40"
      cy="24"
      r="16"
      fill={lit ? '#FEF08A' : '#FFFFFF'}
      stroke="#1E293B"
      strokeWidth="2.6"
    />
    <path
      d="M26 28 C 32 14, 48 14, 54 28"
      stroke={lit ? '#D97706' : '#1E293B'}
      strokeWidth="2.4"
      fill="none"
    />
    <circle cx="40" cy="20" r="3.5" fill="none" stroke={lit ? '#D97706' : '#1E293B'} strokeWidth="2" />
  </svg>
);

export const SymbolLed: React.FC<{ lit?: boolean; className?: string }> = ({
  lit = false,
  className = 'w-20 h-12',
}) => (
  <svg viewBox="0 0 80 48" className={className} fill="none" aria-label="LED symbol">
    <line x1="6" y1="28" x2="27" y2="28" stroke="#1E293B" strokeWidth="2.8" />
    <polygon
      points="27,16 27,40 49,28"
      fill={lit ? '#4ADE80' : '#FFFFFF'}
      stroke="#1E293B"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <line x1="49" y1="16" x2="49" y2="40" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="49" y1="28" x2="74" y2="28" stroke="#1E293B" strokeWidth="2.8" />
    {/* Two emitted light arrows */}
    <path d="M41 13 L49 5 M45 5 L49 5 L49 9" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M49 17 L57 9 M53 9 L57 9 L57 13" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SymbolSwitch: React.FC<{ closed?: boolean; className?: string }> = ({
  closed = false,
  className = 'w-20 h-12',
}) => (
  <svg viewBox="0 0 80 48" className={className} fill="none" aria-label={closed ? 'Switch ON symbol' : 'Switch OFF symbol'}>
    <line x1="6" y1="28" x2="26" y2="28" stroke="#1E293B" strokeWidth="2.8" />
    <line x1="54" y1="28" x2="74" y2="28" stroke="#1E293B" strokeWidth="2.8" />
    <circle cx="26" cy="28" r="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
    <circle cx="54" cy="28" r="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
    <line
      x1="28"
      y1="26"
      x2={closed ? 52 : 49}
      y2={closed ? 28 : 13}
      stroke={closed ? '#0D9488' : '#1E293B'}
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export const SymbolWire: React.FC<{ className?: string }> = ({ className = 'w-20 h-12' }) => (
  <svg viewBox="0 0 80 48" className={className} fill="none" aria-label="Connecting wire symbol">
    <line x1="8" y1="24" x2="72" y2="24" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="8" cy="24" r="3" fill="#D97706" />
    <circle cx="72" cy="24" r="3" fill="#D97706" />
  </svg>
);

export const DryCellSvg: React.FC<{ label?: string; voltage?: number; className?: string }> = ({
  label = '1.5V',
  className = 'w-24 h-12',
}) => (
  <svg viewBox="0 0 110 54" className={className} aria-label="1.5V AA dry cell">
    <rect x="6" y="10" width="90" height="34" rx="6" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.5" />
    <rect x="6" y="10" width="28" height="34" rx="5" fill="#1E293B" />
    <rect x="96" y="19" width="9" height="16" rx="2.5" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.2" />
    <text x="20" y="32" fill="#FFFFFF" fontSize="16" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">−</text>
    <text x="82" y="32" fill="#1E293B" fontSize="16" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">+</text>
    <text x="55" y="31" fill="#1E293B" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">{label}</text>
  </svg>
);

export const FilamentBulbSvg: React.FC<{
  lit?: boolean;
  fused?: boolean;
  className?: string;
}> = ({ lit = false, fused = false, className = 'w-14 h-16' }) => (
  <svg viewBox="0 0 64 76" className={className} aria-label="Incandescent filament bulb">
    {lit && <circle cx="32" cy="28" r="26" fill="#FACC15" fillOpacity="0.35" className="animate-soft-pulse" />}
    <circle
      cx="32"
      cy="28"
      r="19"
      fill={lit ? '#FEF08A' : '#F8FAFC'}
      stroke="#1E293B"
      strokeWidth="2.5"
    />
    {/* Support wires + Tungsten filament */}
    <line x1="25" y1="45" x2="25" y2="29" stroke="#64748B" strokeWidth="2" />
    <line x1="39" y1="45" x2="39" y2="29" stroke="#64748B" strokeWidth="2" />
    {fused ? (
      <>
        <path d="M25 29 L29 22" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M39 29 L35 23" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ) : (
      <path
        d="M25 29 L28 21 L31 28 L33 21 L36 28 L39 29"
        stroke={lit ? '#EA580C' : '#475569'}
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
    {/* Brass screw base */}
    <rect x="21" y="46" width="22" height="17" rx="4" fill="#94A3B8" stroke="#1E293B" strokeWidth="2.2" />
    <line x1="21" y1="52" x2="43" y2="52" stroke="#475569" strokeWidth="1.8" />
    <line x1="21" y1="57" x2="43" y2="57" stroke="#475569" strokeWidth="1.8" />
    <rect x="27" y="63" width="10" height="5" rx="2" fill="#475569" />
  </svg>
);

export const LedSvg: React.FC<{
  lit?: boolean;
  flipped?: boolean;
  color?: 'green' | 'amber' | 'red';
  className?: string;
}> = ({ lit = false, flipped = false, color = 'green', className = 'w-14 h-16' }) => {
  const palette =
    color === 'amber'
      ? { glow: '#FBBF24', body: lit ? '#FDE047' : '#FEF3C7', stroke: '#B45309' }
      : color === 'red'
      ? { glow: '#F87171', body: lit ? '#EF4444' : '#FEE2E2', stroke: '#991B1B' }
      : { glow: '#4ADE80', body: lit ? '#22C55E' : '#DCFCE7', stroke: '#15803D' };

  return (
    <svg
      viewBox="0 0 64 76"
      className={className}
      style={{ transform: flipped ? 'scaleX(-1)' : undefined }}
      aria-label="Light emitting diode"
    >
      {lit && <circle cx="32" cy="24" r="22" fill={palette.glow} fillOpacity="0.38" className="animate-soft-pulse" />}
      {/* Diode legs: longer (+) on left, shorter (-) on right */}
      <line x1="24" y1="40" x2="24" y2="70" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="40" y1="40" x2="40" y2="58" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
      <text x="14" y="66" fill="#D97706" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">+</text>
      <text x="45" y="57" fill="#1E293B" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">−</text>
      {/* Dome */}
      <path
        d="M17 40 V25 A15 15 0 0 1 47 25 V40 Z"
        fill={palette.body}
        stroke={palette.stroke}
        strokeWidth="2.4"
      />
      <rect x="14" y="38" width="36" height="5" rx="2" fill={palette.stroke} />
    </svg>
  );
};
