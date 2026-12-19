// Hedgerow's human input: handlers queue what the player asked for; the world reads it once a tick
import type * as Phaser from 'phaser';
import type { Intent } from './autopilot.ts';

export class Human {
  private queued: Intent = {};
  /** Pointer slot id → downTime of the press that was down at play start. */
  private held = new Map<number, number>();

  push(i: Intent): void {
    Object.assign(this.queued, i);
  }

  read(): Intent {
    const q = this.queued;
    this.queued = {};
    return q;
  }

  /** Ignores these pointers until they are released (the tap that started play must not also place). */
  swallow(pointers: Phaser.Input.Pointer[]): void {
    this.held.clear();
    for (const p of pointers) if (p.isDown) this.held.set(p.id, p.downTime);
  }

  /**
   * True for the press that was down at play start. Phaser reuses pointer slots, so the next touch
   * can arrive on the same id: a press is the swallowed one only if its downTime matches.
   */
  blocked(p: Phaser.Input.Pointer): boolean {
    const t = this.held.get(p.id);
    if (t === undefined) return false;
    if (p.downTime !== t || !p.isDown) {
      this.held.delete(p.id);
      return p.downTime === t;
    }
    return true;
  }
}
