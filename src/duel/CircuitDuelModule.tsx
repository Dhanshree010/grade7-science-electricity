import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  HelpCircle,
  Monitor,
  Volume2,
  VolumeX,
  AlertTriangle,
} from 'lucide-react';
import duelEn from './i18n/en.json';
import { BroadcastChannelTransport } from './transport/broadcastTransport';
import { createRoomConfig, generateRoomCode, normalizeRoomCode } from './duelSeed';
import {
  botPickSabotage,
  botR1DelayMs,
  botR2Choice,
  botR3FixDelayMs,
  createPracticeBot,
} from './botOpponent';
import { DuelAvatar } from './DuelAvatars';
import { DuelLobby } from './DuelLobby';
import { Round1RemoteRace } from './Round1RemoteRace';
import { Round2ConfidenceClash } from './Round2ConfidenceClash';
import { Round3SabotageFix } from './Round3SabotageFix';
import { TiebreakerAudit } from './TiebreakerAudit';
import { DuelRecap } from './DuelRecap';
import {
  totalScore,
  type AvatarId,
  type DuelEvent,
  type DuelPhase,
  type DuelPlayer,
  type DuelRoomConfig,
  type MissedTrap,
  type Round2Lock,
  type SabotageType,
} from './duelTypes';
import { audioEngine } from '../engine/audioEngine';

interface CircuitDuelProps {
  initialRoomCode?: string;
  onSaveCheatNote: (note: string) => void;
  onExit: () => void;
}

export const CircuitDuelModule: React.FC<CircuitDuelProps> = ({
  initialRoomCode = '',
  onSaveCheatNote,
  onExit,
}) => {
  const [phase, setPhase] = useState<DuelPhase>('lobby');
  const [smartboard, setSmartboard] = useState(false);
  const [muted, setMuted] = useState(() => audioEngine.isMuted());
  const [hintOpen, setHintOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [config, setConfig] = useState<DuelRoomConfig | null>(null);
  const [me, setMe] = useState<DuelPlayer | null>(null);
  const [opponent, setOpponent] = useState<DuelPlayer | null>(null);
  const [usingBot, setUsingBot] = useState(false);

  // Round timers & live sync state
  const [timeLeft, setTimeLeft] = useState(60);
  const [r1MyDone, setR1MyDone] = useState<number | null>(null);
  const [r1OppDone, setR1OppDone] = useState<number | null>(null);

  const [r2PollIdx, setR2PollIdx] = useState(0);
  const [r2MyLock, setR2MyLock] = useState<Round2Lock | null>(null);
  const [r2OppLock, setR2OppLock] = useState<Round2Lock | null>(null);
  const [r2Revealed, setR2Revealed] = useState(false);
  const [missedTraps, setMissedTraps] = useState<MissedTrap[]>([]);

  const [r3MyPlant, setR3MyPlant] = useState<SabotageType | null>(null);
  const [r3OppPlant, setR3OppPlant] = useState<SabotageType | null>(null);
  const [r3MyFix, setR3MyFix] = useState<number | null>(null);
  const [r3OppFix, setR3OppFix] = useState<number | null>(null);

  // Disconnect grace overlay (15s)
  const [disconnectSec, setDisconnectSec] = useState<number | null>(null);
  const lastHeartbeatRef = useRef<number>(Date.now());

  // Safe preset reaction toast
  const [toastReaction, setToastReaction] = useState<{ from: string; text: string } | null>(null);

  const transportRef = useRef<BroadcastChannelTransport | null>(null);
  const botTimersRef = useRef<number[]>([]);
  const phaseRef = useRef<DuelPhase>(phase);
  const meRef = useRef<DuelPlayer | null>(me);
  const oppRef = useRef<DuelPlayer | null>(opponent);
  const configRef = useRef<DuelRoomConfig | null>(config);

  phaseRef.current = phase;
  meRef.current = me;
  oppRef.current = opponent;
  configRef.current = config;

  const clearBotTimers = useCallback(() => {
    botTimersRef.current.forEach((id) => window.clearTimeout(id));
    botTimersRef.current = [];
  }, []);

  const resetRoundStates = useCallback(() => {
    setR1MyDone(null);
    setR1OppDone(null);
    setR2PollIdx(0);
    setR2MyLock(null);
    setR2OppLock(null);
    setR2Revealed(false);
    setMissedTraps([]);
    setR3MyPlant(null);
    setR3OppPlant(null);
    setR3MyFix(null);
    setR3OppFix(null);
    setHintOpen(false);
    setDisconnectSec(null);
  }, []);

  const startMatchWithConfig = useCallback(
    (cfg: DuelRoomConfig, isBotMode: boolean) => {
      clearBotTimers();
      resetRoundStates();
      setConfig(cfg);
      setUsingBot(isBotMode);
      setPhase('syncing');
      setTimeout(() => {
        setPhase('round1');
        setTimeLeft(60);
      }, 650);
    },
    [clearBotTimers, resetRoundStates]
  );

  // Show reaction pill briefly
  const showReaction = useCallback((from: string, text: string) => {
    setToastReaction({ from, text });
    window.setTimeout(() => {
      setToastReaction((cur) => (cur?.text === text && cur?.from === from ? null : cur));
    }, 2600);
  }, []);

  // BroadcastChannel incoming event handler
  const handleTransportEvent = useCallback(
    (event: DuelEvent) => {
      switch (event.type) {
        case 'HELLO': {
          if (meRef.current?.isHost && configRef.current) {
            if (oppRef.current && oppRef.current.id !== event.player.id) {
              transportRef.current?.send({ type: 'ROOM_FULL', targetId: event.player.id });
              return;
            }
            setOpponent(event.player);
            lastHeartbeatRef.current = Date.now();
            setDisconnectSec(null);
            transportRef.current?.send({
              type: 'WELCOME',
              host: meRef.current,
              config: configRef.current,
              started: phaseRef.current !== 'waiting',
            });
            if (phaseRef.current === 'waiting') {
              transportRef.current?.send({ type: 'START_MATCH', config: configRef.current });
              startMatchWithConfig(configRef.current, false);
            }
          }
          break;
        }
        case 'WELCOME': {
          if (!meRef.current?.isHost) {
            setOpponent(event.host);
            setConfig(event.config);
            lastHeartbeatRef.current = Date.now();
            setErrorMsg(null);
            startMatchWithConfig(event.config, false);
          }
          break;
        }
        case 'ROOM_FULL': {
          if (meRef.current?.id === event.targetId) {
            setErrorMsg(duelEn.lobby.errRoomFull);
            setPhase('lobby');
          }
          break;
        }
        case 'START_MATCH': {
          startMatchWithConfig(event.config, false);
          break;
        }
        case 'HEARTBEAT': {
          if (oppRef.current?.id === event.playerId) {
            lastHeartbeatRef.current = Date.now();
            setDisconnectSec(null);
          }
          break;
        }
        case 'LEAVE': {
          if (oppRef.current?.id === event.playerId && phaseRef.current !== 'recap') {
            setDisconnectSec(15);
          }
          break;
        }
        case 'R1_FINISH': {
          if (oppRef.current?.id === event.playerId) {
            setR1OppDone(event.elapsedMs);
            setOpponent((p) =>
              p ? { ...p, fastestRepairMs: p.fastestRepairMs ? Math.min(p.fastestRepairMs, event.elapsedMs) : event.elapsedMs } : p
            );
          }
          break;
        }
        case 'R2_LOCK': {
          if (oppRef.current?.id === event.playerId) {
            setR2OppLock(event.lock);
          }
          break;
        }
        case 'R3_PLANT': {
          if (oppRef.current?.id === event.playerId) {
            setR3OppPlant(event.fault);
          }
          break;
        }
        case 'R3_FIX': {
          if (oppRef.current?.id === event.playerId) {
            setR3OppFix(event.elapsedMs);
            setOpponent((p) =>
              p ? { ...p, fastestRepairMs: p.fastestRepairMs ? Math.min(p.fastestRepairMs, event.elapsedMs) : event.elapsedMs } : p
            );
          }
          break;
        }
        case 'TIE_HIT': {
          if (oppRef.current?.id === event.playerId && event.correct && phaseRef.current === 'tiebreaker') {
            setOpponent((p) => (p ? { ...p, scores: { ...p.scores, tiebreaker: 2 } } : p));
            setPhase('recap');
          }
          break;
        }
        case 'REACTION': {
          if (oppRef.current?.id === event.playerId) {
            audioEngine.play('click');
            showReaction(oppRef.current.name, event.text);
          }
          break;
        }
        case 'REMATCH_REQUEST': {
          setMe((p) => (p ? { ...p, scores: { r1: 0, r2: 0, r3: 0, tiebreaker: 0 }, fastestRepairMs: null } : p));
          setOpponent((p) => (p ? { ...p, scores: { r1: 0, r2: 0, r3: 0, tiebreaker: 0 }, fastestRepairMs: null } : p));
          startMatchWithConfig(event.config, false);
          break;
        }
      }
    },
    [showReaction, startMatchWithConfig]
  );

  // Heartbeat sender & disconnect grace detector (live PvP only)
  useEffect(() => {
    if (usingBot || !me || !opponent || phase === 'lobby' || phase === 'waiting' || phase === 'recap') {
      return;
    }
    const ping = window.setInterval(() => {
      transportRef.current?.send({ type: 'HEARTBEAT', playerId: me.id, ts: Date.now() });
      if (Date.now() - lastHeartbeatRef.current > 6000 && disconnectSec === null) {
        setDisconnectSec(15);
      }
    }, 2000);
    return () => window.clearInterval(ping);
  }, [usingBot, me, opponent, phase, disconnectSec]);

  useEffect(() => {
    if (disconnectSec === null) return;
    if (disconnectSec <= 0) {
      showReaction('Match', duelEn.lobby.forfeitWin);
      setDisconnectSec(null);
      setPhase('recap');
      return;
    }
    const t = window.setTimeout(() => setDisconnectSec((s) => (s === null ? null : s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [disconnectSec, showReaction]);

  // Clean unmount
  useEffect(() => {
    return () => {
      clearBotTimers();
      if (meRef.current && !usingBot) {
        transportRef.current?.send({ type: 'LEAVE', playerId: meRef.current.id });
      }
      transportRef.current?.close();
    };
  }, [clearBotTimers, usingBot]);

  // Practice Bot automation per phase
  useEffect(() => {
    if (!usingBot || !config) return;
    clearBotTimers();

    if (phase === 'round1' && r1OppDone === null) {
      const id = window.setTimeout(() => {
        const ms = botR1DelayMs();
        setR1OppDone(ms);
        setOpponent((p) => (p ? { ...p, fastestRepairMs: ms } : p));
      }, botR1DelayMs());
      botTimersRef.current.push(id);
    }

    if (phase === 'round2' && !r2Revealed && !r2OppLock) {
      const pollId = config.r2PollIds[r2PollIdx] ?? duelEn.polls[0].id;
      const poll = duelEn.polls.find((x) => x.id === pollId) ?? duelEn.polls[0];
      const pick = botR2Choice(poll.correct as 'glow' | 'dark');
      const id = window.setTimeout(() => {
        setR2OppLock({ pollIndex: r2PollIdx, prediction: pick.prediction, confidence: pick.confidence });
      }, pick.delayMs);
      botTimersRef.current.push(id);
    }

    if (phase === 'round3_plant' && !r3OppPlant) {
      const id = window.setTimeout(() => {
        setR3OppPlant(botPickSabotage());
      }, 2200 + Math.floor(Math.random() * 2000));
      botTimersRef.current.push(id);
    }

    if (phase === 'round3_fix' && r3OppFix === null) {
      const ms = botR3FixDelayMs();
      const id = window.setTimeout(() => {
        setR3OppFix(ms);
        setOpponent((p) =>
          p ? { ...p, fastestRepairMs: p.fastestRepairMs ? Math.min(p.fastestRepairMs, ms) : ms } : p
        );
      }, ms);
      botTimersRef.current.push(id);
    }
  }, [usingBot, config, phase, r1OppDone, r2PollIdx, r2Revealed, r2OppLock, r3OppPlant, r3OppFix, clearBotTimers]);

  // Countdown Timer
  useEffect(() => {
    if (
      phase !== 'round1' &&
      phase !== 'round2' &&
      phase !== 'round3_plant' &&
      phase !== 'round3_fix'
    ) {
      return;
    }
    if (phase === 'round2' && r2Revealed) return;
    if (timeLeft <= 0) return;

    const id = window.setTimeout(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [phase, timeLeft, r2Revealed]);

  // Round 1 completion & 10s grace logic
  useEffect(() => {
    if (phase !== 'round1') return;
    const bothDone = r1MyDone !== null && r1OppDone !== null;
    const firstDoneCap = (r1MyDone !== null || r1OppDone !== null) && timeLeft > 10;
    if (firstDoneCap) {
      setTimeLeft(10);
      return;
    }
    if (bothDone || timeLeft === 0) {
      // Score Round 1
      let myPts = 0;
      let oppPts = 0;
      if (r1MyDone !== null && r1OppDone !== null) {
        if (r1MyDone <= r1OppDone) {
          myPts = 5;
          oppPts = 3;
        } else {
          myPts = 3;
          oppPts = 5;
        }
      } else if (r1MyDone !== null) {
        myPts = 5;
      } else if (r1OppDone !== null) {
        oppPts = 5;
      }
      setMe((p) => (p ? { ...p, scores: { ...p.scores, r1: myPts } } : p));
      setOpponent((p) => (p ? { ...p, scores: { ...p.scores, r1: oppPts } } : p));
      const t = window.setTimeout(() => {
        setPhase('round2');
        setR2PollIdx(0);
        setR2MyLock(null);
        setR2OppLock(null);
        setR2Revealed(false);
        setTimeLeft(15);
      }, 900);
      return () => window.clearTimeout(t);
    }
  }, [phase, r1MyDone, r1OppDone, timeLeft]);

  // Round 2 auto-reveal when both lock in OR timer hits 0
  useEffect(() => {
    if (phase !== 'round2' || r2Revealed) return;
    if ((r2MyLock && r2OppLock) || timeLeft === 0) {
      setR2Revealed(true);
    }
  }, [phase, r2MyLock, r2OppLock, timeLeft, r2Revealed]);

  // Round 3 Phase A -> Phase B transition
  useEffect(() => {
    if (phase !== 'round3_plant') return;
    if ((r3MyPlant && r3OppPlant) || timeLeft === 0) {
      if (!r3MyPlant) setR3MyPlant(botPickSabotage());
      if (!r3OppPlant) setR3OppPlant(botPickSabotage());
      setPhase('round3_fix');
      setTimeLeft(60);
    }
  }, [phase, r3MyPlant, r3OppPlant, timeLeft]);

  // Round 3 Phase B scoring & tiebreaker check
  useEffect(() => {
    if (phase !== 'round3_fix') return;
    const bothDone = r3MyFix !== null && r3OppFix !== null;
    if (bothDone || timeLeft === 0) {
      let myPts = 0;
      let oppPts = 0;
      if (r3MyFix !== null && r3OppFix !== null) {
        if (r3MyFix <= r3OppFix) {
          myPts = 5;
          oppPts = 3;
        } else {
          myPts = 3;
          oppPts = 5;
        }
      } else if (r3MyFix !== null) {
        myPts = 5 + 2; // Winner + 2 bonus for stumping opponent!
      } else if (r3OppFix !== null) {
        oppPts = 5 + 2;
      }

      const nextMeTotal = me ? totalScore(me) + myPts : myPts;
      const nextOppTotal = opponent ? totalScore(opponent) + oppPts : oppPts;

      setMe((p) => (p ? { ...p, scores: { ...p.scores, r3: myPts } } : p));
      setOpponent((p) => (p ? { ...p, scores: { ...p.scores, r3: oppPts } } : p));

      const t = window.setTimeout(() => {
        if (nextMeTotal === nextOppTotal) {
          setPhase('tiebreaker');
        } else {
          setPhase('recap');
        }
      }, 900);
      return () => window.clearTimeout(t);
    }
  }, [phase, r3MyFix, r3OppFix, timeLeft, me, opponent]);

  // Lobby Actions
  const handleCreateRoom = (name: string, avatar: AvatarId) => {
    const code = generateRoomCode();
    const cfg = createRoomConfig(code);
    const host: DuelPlayer = {
      id: `p-${Date.now()}`,
      name,
      avatar,
      isHost: true,
      scores: { r1: 0, r2: 0, r3: 0, tiebreaker: 0 },
      fastestRepairMs: null,
      connectedAt: Date.now(),
    };
    setErrorMsg(null);
    setMe(host);
    setOpponent(null);
    setConfig(cfg);
    setUsingBot(false);
    const tr = new BroadcastChannelTransport();
    tr.join(code, handleTransportEvent);
    transportRef.current = tr;
    setPhase('waiting');
  };

  const handleJoinRoom = (rawCode: string, name: string, avatar: AvatarId) => {
    const code = normalizeRoomCode(rawCode);
    const guest: DuelPlayer = {
      id: `p-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      name,
      avatar,
      isHost: false,
      scores: { r1: 0, r2: 0, r3: 0, tiebreaker: 0 },
      fastestRepairMs: null,
      connectedAt: Date.now(),
    };
    setErrorMsg(null);
    setMe(guest);
    setUsingBot(false);
    const tr = new BroadcastChannelTransport();
    tr.join(code, handleTransportEvent);
    transportRef.current = tr;
    tr.send({ type: 'HELLO', player: guest });
    setPhase('syncing');

    // If no host responds within 3.5s, show friendly error
    window.setTimeout(() => {
      if (phaseRef.current === 'syncing' && !oppRef.current) {
        tr.close();
        setErrorMsg(duelEn.lobby.errRoomNotFound);
        setPhase('lobby');
      }
    }, 3500);
  };

  const handlePlayBot = (name: string, avatar: AvatarId) => {
    const code = generateRoomCode();
    const cfg = createRoomConfig(code);
    const player: DuelPlayer = {
      id: `p-${Date.now()}`,
      name,
      avatar,
      isHost: true,
      scores: { r1: 0, r2: 0, r3: 0, tiebreaker: 0 },
      fastestRepairMs: null,
      connectedAt: Date.now(),
    };
    setErrorMsg(null);
    setMe(player);
    setOpponent(createPracticeBot());
    startMatchWithConfig(cfg, true);
  };

  const handleRematch = () => {
    if (!config || !me) return;
    const newCfg = createRoomConfig(config.roomCode);
    setMe((p) => (p ? { ...p, scores: { r1: 0, r2: 0, r3: 0, tiebreaker: 0 }, fastestRepairMs: null } : p));
    setOpponent((p) => (p ? { ...p, scores: { r1: 0, r2: 0, r3: 0, tiebreaker: 0 }, fastestRepairMs: null } : p));
    if (!usingBot) {
      transportRef.current?.send({
        type: 'REMATCH_REQUEST',
        playerId: me.id,
        newSeed: newCfg.roundSeed,
        config: newCfg,
      });
    }
    startMatchWithConfig(newCfg, usingBot);
  };

  const handleCopyCode = () => {
    if (!config?.roomCode) return;
    audioEngine.play('click');
    void navigator.clipboard?.writeText(config.roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const sendReaction = (text: string) => {
    if (!me) return;
    audioEngine.play('click');
    showReaction(me.name, text);
    if (!usingBot) {
      transportRef.current?.send({ type: 'REACTION', playerId: me.id, text, ts: Date.now() });
    }
  };

  const roundBadge =
    phase === 'round1'
      ? '1/3'
      : phase === 'round2'
      ? '2/3'
      : phase === 'round3_plant' || phase === 'round3_fix'
      ? '3/3'
      : phase === 'tiebreaker'
      ? 'TB'
      : null;

  return (
    <div
      className={`min-h-screen flex flex-col bg-white text-ink ${
        smartboard ? 'text-[106%] contrast-125' : ''
      }`}
    >
      {/* Slim Sticky 56px Top Bar */}
      <header className="sticky top-0 z-40 h-14 bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Back arrow + Room Code badge */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              transportRef.current?.close();
              clearBotTimers();
              onExit();
            }}
            className="min-w-[44px] min-h-[40px] inline-flex items-center justify-center gap-1 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-ink"
            aria-label="Back to Medha Vatika"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>

          {config && phase !== 'lobby' && (
            <button
              type="button"
              onClick={handleCopyCode}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-slate-200 bg-blueprint font-mono text-xs font-bold text-ink hover:border-verified"
              title="Click to copy room code"
            >
              <span>{config.roomCode}</span>
              {copiedCode ? <Check className="w-3.5 h-3.5 text-verified" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            </button>
          )}
        </div>

        {/* Center: Live P1 vs P2 Score Bar + Round Indicator */}
        {me && opponent && phase !== 'lobby' && phase !== 'waiting' ? (
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex items-center gap-1.5">
              <DuelAvatar id={me.avatar} className="w-7 h-7 hidden sm:block" />
              <span className="text-xs font-semibold text-ink truncate max-w-[68px]">{me.name}</span>
              <span className="font-mono text-sm font-bold text-verified">{totalScore(me)}</span>
            </div>

            {roundBadge && (
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-ink">
                {roundBadge}
              </span>
            )}

            <div className="flex items-center gap-1.5">
              <span className="font-mono text-sm font-bold text-copper">{totalScore(opponent)}</span>
              <span className="text-xs font-semibold text-ink truncate max-w-[68px]">{opponent.name}</span>
              <DuelAvatar id={opponent.avatar} className="w-7 h-7 hidden sm:block" />
            </div>
          </div>
        ) : (
          <div className="text-sm font-bold text-ink">{duelEn.title}</div>
        )}

        {/* Right: Mute, Hint, Smartboard */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              audioEngine.setMuted(next);
            }}
            className={`min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border ${
              muted ? 'border-rose-200 bg-rose-50 text-fault' : 'border-slate-200 bg-white text-ink'
            }`}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setHintOpen((v) => !v)}
            className={`min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border ${
              hintOpen ? 'border-amber-400 bg-amber-50 text-copper' : 'border-slate-200 bg-white text-ink'
            }`}
            aria-label="Toggle Hint"
            title="Hint"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setSmartboard((v) => !v)}
            className={`hidden sm:inline-flex min-w-[38px] min-h-[38px] items-center justify-center rounded-lg border ${
              smartboard ? 'border-verified bg-teal-50 text-verified' : 'border-slate-200 bg-white text-ink'
            }`}
            aria-label="Toggle Smartboard high-contrast mode"
            title="Teacher / Smartboard View"
          >
            <Monitor className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-3 sm:px-5 py-4 sm:py-5">
        {phase === 'lobby' || phase === 'waiting' || phase === 'syncing' ? (
          <DuelLobby
            initialJoinCode={initialRoomCode}
            mode={phase === 'waiting' ? 'waiting' : phase === 'syncing' ? 'syncing' : 'setup'}
            roomCode={config?.roomCode}
            errorMsg={errorMsg}
            onBack={onExit}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onPlayBot={handlePlayBot}
            onCancelWaiting={() => {
              transportRef.current?.close();
              setPhase('lobby');
            }}
            onSwitchToBot={() => {
              if (!me || !config) return;
              transportRef.current?.close();
              setOpponent(createPracticeBot());
              startMatchWithConfig(config, true);
            }}
          />
        ) : phase === 'round1' && config && opponent ? (
          <Round1RemoteRace
            fault={config.r1Fault}
            opponentName={opponent.name}
            opponentFinishedAtMs={r1OppDone}
            timeLeftSec={timeLeft}
            hintOpen={hintOpen}
            onFinish={(ms) => {
              setR1MyDone(ms);
              setMe((p) =>
                p ? { ...p, fastestRepairMs: p.fastestRepairMs ? Math.min(p.fastestRepairMs, ms) : ms } : p
              );
              if (!usingBot && me) {
                transportRef.current?.send({ type: 'R1_FINISH', playerId: me.id, elapsedMs: ms });
              }
            }}
          />
        ) : phase === 'round2' && config && me && opponent ? (
          <Round2ConfidenceClash
            pollIds={config.r2PollIds}
            myName={me.name}
            opponentName={opponent.name}
            opponentLock={r2OppLock}
            timeLeftSec={timeLeft}
            hintOpen={hintOpen}
            pollIndex={r2PollIdx}
            revealed={r2Revealed}
            onLockIn={(lock) => {
              setR2MyLock(lock);
              if (!usingBot) {
                transportRef.current?.send({ type: 'R2_LOCK', playerId: me.id, lock });
              }
            }}
            onScoreUpdate={(_idx, myDelta, oppDelta, trap) => {
              setMe((p) =>
                p ? { ...p, scores: { ...p.scores, r2: Math.max(0, p.scores.r2 + myDelta) } } : p
              );
              setOpponent((p) =>
                p ? { ...p, scores: { ...p.scores, r2: Math.max(0, p.scores.r2 + oppDelta) } } : p
              );
              if (trap) {
                setMissedTraps((prev) =>
                  prev.some((x) => x.pollId === trap.pollId) ? prev : [...prev, trap]
                );
              }
            }}
            onAdvancePoll={() => {
              if (r2PollIdx < 2) {
                setR2PollIdx((i) => i + 1);
                setR2MyLock(null);
                setR2OppLock(null);
                setR2Revealed(false);
                setTimeLeft(15);
              } else {
                setPhase('round3_plant');
                setTimeLeft(15);
              }
            }}
          />
        ) : (phase === 'round3_plant' || phase === 'round3_fix') && opponent ? (
          <Round3SabotageFix
            phase={phase === 'round3_plant' ? 'plant' : 'fix'}
            timeLeftSec={timeLeft}
            opponentName={opponent.name}
            opponentFaultForMe={r3OppPlant ?? 'flip_led'}
            myPlantedFault={r3MyPlant}
            opponentFixed={r3OppFix !== null}
            hintOpen={hintOpen}
            onPlant={(fault) => {
              setR3MyPlant(fault);
              if (!usingBot && me) {
                transportRef.current?.send({ type: 'R3_PLANT', playerId: me.id, fault });
              }
            }}
            onFixed={(ms) => {
              setR3MyFix(ms);
              setMe((p) =>
                p ? { ...p, fastestRepairMs: p.fastestRepairMs ? Math.min(p.fastestRepairMs, ms) : ms } : p
              );
              if (!usingBot && me) {
                transportRef.current?.send({ type: 'R3_FIX', playerId: me.id, elapsedMs: ms });
              }
            }}
          />
        ) : phase === 'tiebreaker' && config ? (
          <TiebreakerAudit
            variant={config.tiebreakerVariant}
            hintOpen={hintOpen}
            onResult={(ok) => {
              if (!ok || !me) return;
              if (!usingBot) {
                transportRef.current?.send({ type: 'TIE_HIT', playerId: me.id, correct: true, ts: Date.now() });
              }
              setMe((p) => (p ? { ...p, scores: { ...p.scores, tiebreaker: 2 } } : p));
              setPhase('recap');
            }}
          />
        ) : phase === 'recap' && me && opponent ? (
          <DuelRecap
            me={me}
            opponent={opponent}
            missedTraps={missedTraps}
            onSaveTrapNote={onSaveCheatNote}
            onRematch={handleRematch}
            onNewRoom={() => {
              transportRef.current?.close();
              clearBotTimers();
              resetRoundStates();
              setOpponent(null);
              setConfig(null);
              setPhase('lobby');
            }}
            onBackHome={onExit}
          />
        ) : null}
      </main>

      {/* Safe Preset Reactions Bar (active during live duel rounds) */}
      {me && opponent && phase !== 'lobby' && phase !== 'waiting' && phase !== 'syncing' && (
        <footer className="sticky bottom-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-3 py-2">
          <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {duelEn.reactions.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => sendReaction(text)}
                  className="min-h-[38px] px-3 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-verified text-xs font-semibold text-ink transition"
                >
                  {text}
                </button>
              ))}
            </div>

            {toastReaction && (
              <div className="px-3 py-1 rounded-full bg-ink text-white text-xs font-semibold">
                {toastReaction.from}: “{toastReaction.text}”
              </div>
            )}
          </div>
        </footer>
      )}

      {/* Disconnect Grace Overlay (15s reconnect countdown) */}
      {disconnectSec !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-xl">
            <AlertTriangle className="w-8 h-8 text-fault mx-auto" />
            <h2 className="text-lg font-bold text-ink">{duelEn.lobby.disconnectTitle}</h2>
            <p className="text-sm text-slate-600">{duelEn.lobby.disconnectSub}</p>
            <div className="font-mono text-3xl font-bold text-fault">{disconnectSec}s</div>
            <button
              type="button"
              onClick={() => {
                setDisconnectSec(null);
                setUsingBot(true);
                setOpponent(createPracticeBot());
              }}
              className="w-full min-h-[44px] rounded-xl bg-verified text-white text-sm font-semibold"
            >
              {duelEn.lobby.switchBot}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
