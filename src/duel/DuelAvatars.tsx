import React from 'react';
import type { AvatarId } from './duelTypes';

export const AVATAR_OPTIONS: Array<{ id: AvatarId; label: string }> = [
  { id: 'aarav', label: 'Aarav' },
  { id: 'meera', label: 'Meera' },
  { id: 'bulb_bot', label: 'Bulb Bot' },
  { id: 'copper_cat', label: 'Copper Cat' },
];

export const DuelAvatar: React.FC<{ id: AvatarId; className?: string }> = ({
  id,
  className = 'w-10 h-10',
}) => {
  switch (id) {
    case 'aarav':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-label="Aarav avatar">
          <circle cx="24" cy="24" r="22" fill="#E0F2FE" stroke="#0D9488" strokeWidth="2.5" />
          <circle cx="24" cy="21" r="10" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M14 19 C15 11, 33 11, 34 19 C30 15, 18 15, 14 19 Z" fill="#1E293B" />
          <circle cx="20.5" cy="21" r="1.4" fill="#1E293B" />
          <circle cx="27.5" cy="21" r="1.4" fill="#1E293B" />
          <path d="M20 25.5 Q24 28.5 28 25.5" stroke="#1E293B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M11 40 C13 33, 35 33, 37 40" fill="#0D9488" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'meera':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-label="Meera avatar">
          <circle cx="24" cy="24" r="22" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="14" cy="18" r="5" fill="#1E293B" />
          <circle cx="34" cy="18" r="5" fill="#1E293B" />
          <circle cx="24" cy="21" r="10" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M14 19 C16 11, 32 11, 34 19" fill="#1E293B" />
          <circle cx="20.5" cy="21" r="1.4" fill="#1E293B" />
          <circle cx="27.5" cy="21" r="1.4" fill="#1E293B" />
          <path d="M20.5 25.5 Q24 28.5 27.5 25.5" stroke="#1E293B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M11 40 C13 33, 35 33, 37 40" fill="#D97706" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'bulb_bot':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-label="Bulb Bot avatar">
          <circle cx="24" cy="24" r="22" fill="#FEF9C3" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="24" cy="21" r="11" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="20" cy="20" r="1.8" fill="#1E293B" />
          <circle cx="28" cy="20" r="1.8" fill="#1E293B" />
          <path d="M19 25 H29" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          <rect x="18" y="31" width="12" height="8" rx="2.5" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
          <line x1="24" y1="6" x2="24" y2="9" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} aria-label="Copper Cat avatar">
          <circle cx="24" cy="24" r="22" fill="#FFEDD5" stroke="#D97706" strokeWidth="2.5" />
          <polygon points="14,19 16,10 22,16" fill="#EA8C3A" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="34,19 32,10 26,16" fill="#EA8C3A" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="24" cy="25" r="11" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="20" cy="24" r="1.6" fill="#1E293B" />
          <circle cx="28" cy="24" r="1.6" fill="#1E293B" />
          <polygon points="22.5,27 25.5,27 24,29" fill="#1E293B" />
          <path d="M10 25 H15 M10 28 H15 M33 25 H38 M33 28 H38" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
};
