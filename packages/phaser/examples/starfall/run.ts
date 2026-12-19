// Starfall's run state: shields, invulnerability, grazes, score
export const SHIELDS = 3;
const INVULN_MS = 1600;
const GRAZE_POINTS = 25;
const CLEAR_BONUS = 2500;
const SHIELD_BONUS = 1000;

export class Run {
  shields = SHIELDS;
  invuln = 0;
  grazes = 0;
  cleared = false;

  reset(): void {
    this.shields = SHIELDS;
    this.invuln = 0;
    this.grazes = 0;
    this.cleared = false;
  }

  get dead(): boolean {
    return this.shields <= 0;
  }

  /** Advances the invulnerability timer by `ms`. */
  tick(ms: number): void {
    this.invuln = Math.max(0, this.invuln - ms);
  }

  graze(n: number): void {
    this.grazes += n;
  }

  /** A spark touched the comet: false (and no cost) while invulnerable. */
  hit(): boolean {
    if (this.invuln > 0 || this.dead) return false;
    this.shields--;
    this.invuln = INVULN_MS;
    return true;
  }

  /** Points: ten a second survived, 25 a graze, and a bonus for clearing the storm with shields left. */
  score(t: number): number {
    const bonus = this.cleared ? CLEAR_BONUS + SHIELD_BONUS * this.shields : 0;
    return Math.floor(t / 100) + this.grazes * GRAZE_POINTS + bonus;
  }
}
