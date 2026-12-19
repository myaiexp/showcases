// The 13-key strip: which key lies under a point, and how several fingers share one voice
export const KEYS = 13;
const WHITE = [0, 2, 4, 5, 7, 9, 11, 12];
const BLACK: readonly [key: number, whiteBefore: number][] = [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5]];
export const BLACK_W = 0.6;
export const BLACK_H = 0.6;

/** Left edge and width of key `k` along the strip, as fractions of its width. */
export function keySpan(k: number): { x: number; w: number; black: boolean } {
  const wi = WHITE.indexOf(k);
  if (wi >= 0) return { x: wi / WHITE.length, w: 1 / WHITE.length, black: false };
  const [, before] = BLACK.find(([key]) => key === k)!;
  const w = BLACK_W / WHITE.length;
  return { x: (before + 1) / WHITE.length - w / 2, w, black: true };
}

/** The key under (x, y), both 0..1 across the strip; black keys cover the top of the strip. */
export function keyAt(x: number, y: number): number {
  const cx = Math.min(0.999999, Math.max(0, x));
  if (y < BLACK_H) {
    for (const [k] of BLACK) {
      const s = keySpan(k);
      if (cx >= s.x && cx < s.x + s.w) return k;
    }
  }
  return WHITE[Math.floor(cx * WHITE.length)]!;
}

/** Computer keys for the 13 keys, from C. */
export const KEY_CHARS = 'awsedftgyhujk';

export interface Voice {
  /** Pitch to sound now, or undefined when it stays as it is. */
  pitch?: number;
  gate?: 'on' | 'off';
}

/** Fingers (or keyboard keys) share one voice: last key wins, the gate stays open until the last lifts. */
export class Fingers {
  private readonly held = new Map<number, number>();

  get pressed(): ReadonlySet<number> {
    return new Set(this.held.values());
  }

  /** The key sounding now: the most recent one still held. */
  get last(): number | undefined {
    return [...this.held.values()].pop();
  }

  down(id: number, key: number): Voice {
    const first = this.held.size === 0;
    this.held.delete(id);
    this.held.set(id, key);
    return first ? { pitch: key, gate: 'on' } : { pitch: key };
  }

  /** A finger sliding to another key: a glissando, with no new gate. */
  move(id: number, key: number): Voice {
    const was = this.held.get(id);
    if (was === undefined || was === key) return {};
    this.held.delete(id);
    this.held.set(id, key);
    return { pitch: key };
  }

  up(id: number): Voice {
    if (!this.held.delete(id)) return {};
    if (this.held.size === 0) return { gate: 'off' };
    return { pitch: [...this.held.values()].pop()! };
  }

  clear(): Voice {
    const any = this.held.size > 0;
    this.held.clear();
    return any ? { gate: 'off' } : {};
  }
}
