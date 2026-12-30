export type AvatarId = 'aarav' | 'meera' | 'bulb_bot' | 'copper_cat';

export type PredictionChoice = 'glow' | 'dark';
export type ConfidenceLevel = 'guessing' | 'fairly_sure' | 'certain';

export type SabotageType =
  | 'flip_led'
  | 'rubber_bridge'
  | 'unstripped_wire'
  | 'reversed_cell'
  | 'fused_bulb';

export type DuelPhase =
  | 'lobby'
  | 'waiting'
  | 'syncing'
  | 'round1'
  | 'round2'
  | 'round3_plant'
  | 'round3_fix'
  | 'tiebreaker'
  | 'recap';

export interface DuelPlayer {
  id: string;
  name: string;
  avatar: AvatarId;
  isHost: boolean;
  isBot?: boolean;
  scores: {
    r1: number;
    r2: number;
    r3: number;
    tiebreaker: number;
  };
  fastestRepairMs: number | null;
  connectedAt: number;
}

export interface Round2Lock {
  pollIndex: number;
  prediction: PredictionChoice;
  confidence: ConfidenceLevel;
}

export interface MissedTrap {
  pollId: string;
  title: string;
  explanation: string;
  ncertRef: string;
}

export interface RemoteFault {
  kind: 'corroded_spring' | 'corroded_tab';
  bayIndex: 0 | 1;
}

export interface DuelRoomConfig {
  roomCode: string;
  roundSeed: number;
  r1Fault: RemoteFault;
  r2PollIds: string[];
  tiebreakerVariant: 0 | 1;
}

export type DuelEvent =
  | { type: 'HELLO'; player: DuelPlayer }
  | { type: 'WELCOME'; host: DuelPlayer; config: DuelRoomConfig; started: boolean }
  | { type: 'ROOM_FULL'; targetId: string }
  | { type: 'HEARTBEAT'; playerId: string; ts: number }
  | { type: 'LEAVE'; playerId: string }
  | { type: 'START_MATCH'; config: DuelRoomConfig }
  | { type: 'R1_FINISH'; playerId: string; elapsedMs: number }
  | { type: 'R2_LOCK'; playerId: string; lock: Round2Lock }
  | { type: 'R3_PLANT'; playerId: string; fault: SabotageType }
  | { type: 'R3_FIX'; playerId: string; elapsedMs: number }
  | { type: 'TIE_HIT'; playerId: string; correct: boolean; ts: number }
  | { type: 'REACTION'; playerId: string; text: string; ts: number }
  | { type: 'REMATCH_REQUEST'; playerId: string; newSeed: number; config: DuelRoomConfig };

export function totalScore(p: DuelPlayer): number {
  return p.scores.r1 + p.scores.r2 + p.scores.r3 + p.scores.tiebreaker;
}

export function calcR2Points(
  prediction: PredictionChoice,
  correct: PredictionChoice,
  confidence: ConfidenceLevel
): { delta: number; isBrainReset: boolean } {
  if (prediction === correct) {
    if (confidence === 'certain') return { delta: 3, isBrainReset: false };
    if (confidence === 'fairly_sure') return { delta: 2, isBrainReset: false };
    return { delta: 1, isBrainReset: false };
  }
  if (confidence === 'certain') return { delta: -1, isBrainReset: true };
  return { delta: 0, isBrainReset: false };
}
