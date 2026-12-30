import type { ConfidenceLevel, DuelPlayer, PredictionChoice, SabotageType } from './duelTypes';

export function createPracticeBot(): DuelPlayer {
  return {
    id: 'practice-bot',
    name: 'Aarav Bot',
    avatar: 'bulb_bot',
    isHost: false,
    isBot: true,
    scores: { r1: 0, r2: 0, r3: 0, tiebreaker: 0 },
    fastestRepairMs: null,
    connectedAt: Date.now(),
  };
}

/** Realistic student completion time for Round 1 TV Remote Race (22s–40s). */
export function botR1DelayMs(): number {
  return 22000 + Math.floor(Math.random() * 18000);
}

/** Realistic student prediction + confidence dial for Round 2 polls. */
export function botR2Choice(
  correct: PredictionChoice
): { prediction: PredictionChoice; confidence: ConfidenceLevel; delayMs: number } {
  const isRight = Math.random() < 0.72;
  const prediction: PredictionChoice = isRight ? correct : correct === 'glow' ? 'dark' : 'glow';
  const roll = Math.random();
  const confidence: ConfidenceLevel =
    roll < 0.35 ? 'guessing' : roll < 0.72 ? 'fairly_sure' : 'certain';
  return { prediction, confidence, delayMs: 2800 + Math.floor(Math.random() * 5200) };
}

/** Secret sabotage choice for Round 3 Phase A. */
export function botPickSabotage(): SabotageType {
  const list: SabotageType[] = [
    'flip_led',
    'rubber_bridge',
    'unstripped_wire',
    'reversed_cell',
    'fused_bulb',
  ];
  return list[Math.floor(Math.random() * list.length)];
}

/** Realistic repair time for Round 3 Phase B (16s–34s). */
export function botR3FixDelayMs(): number {
  return 16000 + Math.floor(Math.random() * 18000);
}
