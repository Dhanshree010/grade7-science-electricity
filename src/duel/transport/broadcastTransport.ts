import type { DuelEvent } from '../duelTypes';
import type { BattleTransport } from './battleTransport';

/**
 * Adapter A: Zero-backend live 1v1 sync using BroadcastChannel + localStorage fallback.
 * Open two side-by-side browser tabs/windows pointing to the same origin (e.g. localhost:4173/?room=MV7K)
 * to play a live 1v1 Circuit Duel instantly!
 */
export class BroadcastChannelTransport implements BattleTransport {
  private channel: BroadcastChannel | null = null;
  private storageKey = '';
  private listener: ((event: DuelEvent) => void) | null = null;
  private storageHandler: ((e: StorageEvent) => void) | null = null;
  private seenIds = new Set<string>();
  private instanceId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  join(roomCode: string, onEvent: (event: DuelEvent) => void): () => void {
    this.close();
    const code = roomCode.toUpperCase();
    this.storageKey = `mv_duel_evt_${code}`;
    this.listener = onEvent;

    const deliver = (envelope: { sender: string; msgId: string; event: DuelEvent }) => {
      if (envelope.sender === this.instanceId) return;
      if (this.seenIds.has(envelope.msgId)) return;
      this.seenIds.add(envelope.msgId);
      if (this.seenIds.size > 200) {
        const first = this.seenIds.values().next().value;
        if (first) this.seenIds.delete(first);
      }
      this.listener?.(envelope.event);
    };

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`medhavatika_duel_${code}`);
      this.channel.onmessage = (msg) => {
        if (msg.data && msg.data.event) deliver(msg.data);
      };
    }

    this.storageHandler = (e: StorageEvent) => {
      if (e.key !== this.storageKey || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (parsed && parsed.event) deliver(parsed);
      } catch {
        // ignore malformed storage entries
      }
    };
    window.addEventListener('storage', this.storageHandler);

    return () => this.close();
  }

  send(event: DuelEvent): void {
    const envelope = {
      sender: this.instanceId,
      msgId: `${this.instanceId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      event,
    };
    try {
      this.channel?.postMessage(envelope);
    } catch {
      // channel closed
    }
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(envelope));
    } catch {
      // ignore storage quota errors
    }
  }

  close(): void {
    try {
      this.channel?.close();
    } catch {
      // ignore
    }
    this.channel = null;
    if (this.storageHandler) {
      window.removeEventListener('storage', this.storageHandler);
      this.storageHandler = null;
    }
    this.listener = null;
  }
}
