import duelEn from './i18n/en.json';
import type { DuelRoomConfig, RemoteFault } from './duelTypes';

const BLOCKED_WORDS = ['bad', 'dumb', 'stupid', 'idiot', 'hate', 'kill', 'shit', 'fuck', 'damn', 'hell', 'ass'];

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Generates a 4-character alphanumeric room code avoiding ambiguous 0/O/1/I. */
export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
}

/** Deterministic PRNG (Mulberry32) so both players share identical faults & polls. */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sanitizeNickname(raw: string): { ok: boolean; value: string; reason?: string } {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 12);
  if (cleaned.length < 1) {
    return { ok: false, value: '', reason: duelEn.lobby.errNickname };
  }
  const lower = cleaned.toLowerCase();
  if (BLOCKED_WORDS.some((w) => lower.includes(w))) {
    return { ok: false, value: '', reason: duelEn.lobby.errNickname };
  }
  return { ok: true, value: cleaned };
}

export function createRoomConfig(roomCode: string, roundSeed = Math.floor(Math.random() * 900000) + 100000): DuelRoomConfig {
  const rng = createSeededRng(roundSeed);
  const pollIds = duelEn.polls.map((p) => p.id);
  // Deterministic Fisher-Yates shuffle
  for (let i = pollIds.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pollIds[i], pollIds[j]] = [pollIds[j], pollIds[i]];
  }

  const r1Fault: RemoteFault = {
    kind: rng() < 0.7 ? 'corroded_spring' : 'corroded_tab',
    bayIndex: rng() < 0.5 ? 0 : 1,
  };

  return {
    roomCode,
    roundSeed,
    r1Fault,
    r2PollIds: pollIds.slice(0, 3),
    tiebreakerVariant: rng() < 0.5 ? 0 : 1,
  };
}
