import { describe, expect, it } from 'vitest';
import { createRoomConfig, generateRoomCode, normalizeRoomCode, sanitizeNickname } from './duelSeed';
import { calcR2Points } from './duelTypes';

describe('Circuit Duel deterministic helpers & scoring', () => {
  it('generates valid 4-character alphanumeric room codes without ambiguous chars', () => {
    for (let i = 0; i < 20; i++) {
      const code = generateRoomCode();
      expect(code).toMatch(/^[A-HJ-NP-Z2-9]{4}$/);
    }
    expect(normalizeRoomCode('mv-7k!')).toBe('MV7K');
  });

  it('produces identical faults, polls, and tiebreakers from the same roundSeed', () => {
    const a = createRoomConfig('MV7K', 424242);
    const b = createRoomConfig('MV7K', 424242);
    expect(a.r1Fault).toEqual(b.r1Fault);
    expect(a.r2PollIds).toEqual(b.r2PollIds);
    expect(a.r2PollIds.length).toBe(3);
    expect(a.tiebreakerVariant).toBe(b.tiebreakerVariant);
  });

  it('sanitizes nicknames and blocks profanity', () => {
    expect(sanitizeNickname('  Rohan  ').value).toBe('Rohan');
    expect(sanitizeNickname('AveryLongNicknameHere').value.length).toBe(12);
    expect(sanitizeNickname('').ok).toBe(false);
    expect(sanitizeNickname('stupidkid').ok).toBe(false);
  });

  it('scores Confidence Clash accurately including Brain Reset (-1)', () => {
    expect(calcR2Points('glow', 'glow', 'certain')).toEqual({ delta: 3, isBrainReset: false });
    expect(calcR2Points('glow', 'glow', 'fairly_sure')).toEqual({ delta: 2, isBrainReset: false });
    expect(calcR2Points('glow', 'glow', 'guessing')).toEqual({ delta: 1, isBrainReset: false });
    expect(calcR2Points('glow', 'dark', 'certain')).toEqual({ delta: -1, isBrainReset: true });
    expect(calcR2Points('glow', 'dark', 'fairly_sure')).toEqual({ delta: 0, isBrainReset: false });
    expect(calcR2Points('glow', 'dark', 'guessing')).toEqual({ delta: 0, isBrainReset: false });
  });
});
