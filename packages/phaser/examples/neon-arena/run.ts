// The rules of one round: score, multiplier, lives and the two timed pickups (no Phaser)
export const SHIELD_TIME = 8;
export const SPREAD_TIME = 10;
export const KILLS_PER_STEP = 6;
export const MAX_MULT = 8;

export type HitResult = 'ignored' | 'shield' | 'life' | 'dead';

export class Run {
  score = 0;
  /** Kills in a row without being hit. */
  streak = 0;
  lives = 3;
  wave = 0;
  /** Seconds left of each timed pickup, and of the grace period after a hit. */
  shield = 0;
  spread = 0;
  invuln = 0;

  get mult(): number {
    return Math.min(MAX_MULT, 1 + Math.floor(this.streak / KILLS_PER_STEP));
  }

  reset(): void {
    this.score = this.streak = this.wave = 0;
    this.lives = 3;
    this.shield = this.spread = this.invuln = 0;
  }

  /** A kill worth `base` points: bumps the streak, returns the points scored at the new multiplier. */
  award(base: number): number {
    this.streak++;
    const pts = base * this.mult;
    this.score += pts;
    return pts;
  }

  tick(dt: number): void {
    this.shield = Math.max(0, this.shield - dt);
    this.spread = Math.max(0, this.spread - dt);
    this.invuln = Math.max(0, this.invuln - dt);
  }

  /** The player was touched. A shield soaks it, a hit costs a life and the streak. */
  hit(): HitResult {
    if (this.invuln > 0) return 'ignored';
    if (this.shield > 0) return 'shield';
    this.streak = 0;
    this.lives--;
    this.invuln = 1.6;
    return this.lives <= 0 ? 'dead' : 'life';
  }
}
