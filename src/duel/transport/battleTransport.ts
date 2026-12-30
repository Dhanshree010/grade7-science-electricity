import type { DuelEvent } from '../duelTypes';

/**
 * Clean dual-layer transport abstraction for 1v1 Circuit Duel.
 *
 * Adapter A (Included): `BroadcastChannelTransport` in `./broadcastTransport.ts`
 *   - Uses BroadcastChannel + localStorage storage events so 2 browser tabs/windows
 *     can duel live immediately with zero backend setup.
 *
 * Adapter B (Production Multiplayer Stub — plug into Socket.IO / Firebase / Supabase):
 *   To connect across different devices in production, implement `BattleTransport`:
 *   ```ts
 *   export class SocketIoBattleTransport implements BattleTransport {
 *     private socket = io('https://duel.medhavatika.com');
 *     join(roomCode: string, onEvent: (e: DuelEvent) => void) {
 *       this.socket.emit('duel:join', { roomCode });
 *       this.socket.on('duel:event', onEvent);
 *       return () => this.socket.off('duel:event', onEvent);
 *     }
 *     send(event: DuelEvent) { this.socket.emit('duel:event', event); }
 *     close() { this.socket.disconnect(); }
 *   }
 *   ```
 *   Because all puzzles, faults, and tiebreakers derive deterministically from
 *   `DuelRoomConfig.roundSeed`, both devices stay 100% synchronized with tiny payloads.
 */
export interface BattleTransport {
  join(roomCode: string, onEvent: (event: DuelEvent) => void): () => void;
  send(event: DuelEvent): void;
  close(): void;
}
