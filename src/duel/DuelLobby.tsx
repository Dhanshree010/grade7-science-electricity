import React, { useState } from 'react';
import { ArrowLeft, Bot, Check, Copy, Plus, Users, AlertTriangle } from 'lucide-react';
import duelEn from './i18n/en.json';
import { AVATAR_OPTIONS, DuelAvatar } from './DuelAvatars';
import { normalizeRoomCode, sanitizeNickname } from './duelSeed';
import type { AvatarId } from './duelTypes';
import { audioEngine } from '../engine/audioEngine';

interface DuelLobbyProps {
  initialJoinCode?: string;
  mode: 'setup' | 'waiting' | 'syncing';
  roomCode?: string;
  errorMsg?: string | null;
  onBack: () => void;
  onCreateRoom: (name: string, avatar: AvatarId) => void;
  onJoinRoom: (code: string, name: string, avatar: AvatarId) => void;
  onPlayBot: (name: string, avatar: AvatarId) => void;
  onCancelWaiting: () => void;
  onSwitchToBot: () => void;
}

export const DuelLobby: React.FC<DuelLobbyProps> = ({
  initialJoinCode = '',
  mode,
  roomCode = '',
  errorMsg,
  onBack,
  onCreateRoom,
  onJoinRoom,
  onPlayBot,
  onCancelWaiting,
  onSwitchToBot,
}) => {
  const [name, setName] = useState('Rohan');
  const [avatar, setAvatar] = useState<AvatarId>('aarav');
  const [joinCode, setJoinCode] = useState(normalizeRoomCode(initialJoinCode));
  const [localError, setLocalError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const validateProfile = (): string | null => {
    const res = sanitizeNickname(name);
    if (!res.ok) {
      audioEngine.play('buzz');
      setLocalError(res.reason ?? duelEn.lobby.errNickname);
      return null;
    }
    setLocalError(null);
    return res.value;
  };

  const inviteUrl =
    typeof window !== 'undefined' && roomCode
      ? `${window.location.origin}${window.location.pathname}?room=${roomCode}`
      : '';

  const handleCopyInvite = () => {
    if (!inviteUrl) return;
    audioEngine.play('click');
    void navigator.clipboard?.writeText(inviteUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (mode === 'syncing') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 mx-auto rounded-full border-4 border-slate-200 border-t-verified animate-spin" />
        <p className="text-base font-semibold text-ink">{duelEn.lobby.syncing}</p>
      </div>
    );
  }

  if (mode === 'waiting') {
    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-copper animate-pulse" />
            {duelEn.lobby.waitingTitle}
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {duelEn.lobby.roomCodeLabel}
            </div>
            <div className="font-mono text-4xl font-bold tracking-[0.25em] text-ink mt-1">
              {roomCode}
            </div>
          </div>

          <p className="text-sm text-slate-600 max-w-md mx-auto">{duelEn.lobby.waitingSub}</p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 justify-center">
            <button
              type="button"
              onClick={handleCopyInvite}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-verified hover:bg-teal-700 text-white text-sm font-semibold transition"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? duelEn.lobby.copied : duelEn.lobby.copyInvite}
            </button>
            <button
              type="button"
              onClick={onSwitchToBot}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-ink text-sm font-semibold transition"
            >
              <Bot className="w-4 h-4 text-copper" />
              {duelEn.lobby.startNow}
            </button>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onCancelWaiting}
              className="min-h-[44px] px-4 text-xs font-semibold text-slate-500 hover:text-fault transition"
            >
              {duelEn.lobby.cancel}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-5 py-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">{duelEn.title}</h1>
          <p className="text-sm text-slate-600 mt-0.5">{duelEn.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-ink transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {(errorMsg || localError) && (
        <div
          role="alert"
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium"
        >
          <AlertTriangle className="w-4 h-4 text-fault shrink-0" />
          <span>{localError ?? errorMsg}</span>
        </div>
      )}

      {/* Player Setup Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5 space-y-2">
          <label htmlFor="duel-nickname" className="block text-sm font-semibold text-ink">
            {duelEn.lobby.nicknameLabel}
          </label>
          <input
            id="duel-nickname"
            type="text"
            maxLength={12}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setLocalError(null);
            }}
            placeholder={duelEn.lobby.nicknamePlaceholder}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-blueprint text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-verified"
          />
          <p className="text-xs text-slate-500">{duelEn.lobby.nicknameRule}</p>
        </div>

        <div className="md:col-span-7 space-y-2">
          <span className="block text-sm font-semibold text-ink">{duelEn.lobby.avatarLabel}</span>
          <div className="grid grid-cols-4 gap-2">
            {AVATAR_OPTIONS.map((opt) => {
              const selected = avatar === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    audioEngine.play('click');
                    setAvatar(opt.id);
                  }}
                  className={`min-h-[76px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                    selected
                      ? 'border-verified bg-teal-50 ring-2 ring-verified/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <DuelAvatar id={opt.id} className="w-10 h-10" />
                  <span className="text-[11px] font-semibold text-ink truncate max-w-full">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3 Matchmaking Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Option 1: Create Duel Room */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-verified mb-3">
              <Plus className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-ink">{duelEn.lobby.createRoom}</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{duelEn.lobby.createSub}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              const clean = validateProfile();
              if (!clean) return;
              audioEngine.unlock();
              audioEngine.play('chime');
              onCreateRoom(clean, avatar);
            }}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-verified hover:bg-teal-700 text-white text-sm font-semibold transition"
          >
            {duelEn.lobby.createRoom}
          </button>
        </div>

        {/* Option 2: Join Duel Room */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-copper mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-ink">{duelEn.lobby.joinRoom}</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{duelEn.lobby.joinSub}</p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => {
                setJoinCode(normalizeRoomCode(e.target.value));
                setLocalError(null);
              }}
              placeholder="MV7K"
              aria-label="4-character room code"
              className="w-24 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-blueprint font-mono text-sm font-bold text-center tracking-widest uppercase text-ink focus:outline-none focus:ring-2 focus:ring-copper"
            />
            <button
              type="button"
              onClick={() => {
                const clean = validateProfile();
                if (!clean) return;
                if (joinCode.length !== 4) {
                  audioEngine.play('buzz');
                  setLocalError(duelEn.lobby.errInvalidCode);
                  return;
                }
                audioEngine.unlock();
                audioEngine.play('click');
                onJoinRoom(joinCode, clean, avatar);
              }}
              className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl bg-ink hover:bg-slate-800 text-white text-sm font-semibold transition"
            >
              {duelEn.lobby.joinBtn}
            </button>
          </div>
        </div>

        {/* Option 3: Practice Bot */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-ink mb-3">
              <Bot className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-ink">{duelEn.lobby.practiceBot}</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{duelEn.lobby.practiceSub}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              const clean = validateProfile();
              if (!clean) return;
              audioEngine.unlock();
              audioEngine.play('chime');
              onPlayBot(clean, avatar);
            }}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-copper hover:bg-amber-700 text-white text-sm font-semibold transition"
          >
            {duelEn.lobby.practiceBot}
          </button>
        </div>
      </div>
    </div>
  );
};
