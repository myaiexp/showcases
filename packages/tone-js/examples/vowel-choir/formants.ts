// Vowel Choir logic: puck position to formants, the mouth that makes them, the Auto puck's path
import { CHORD_S, LOOP_S, PROGRESSION, VOWELS, type Letter, type Vowel } from './data.ts';

export interface Formants {
  f1: number;
  f2: number;
  f3: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const POWER = 3;

/**
 * The formants at chart point (x, y): inverse-distance weighting of the five vowels, averaged
 * in log frequency. On a vowel it returns that vowel's own values; everywhere else it stays
 * between the table's extremes (the weights are a convex combination).
 */
export function formantsAt(x: number, y: number): Formants {
  const px = clamp01(x);
  const py = clamp01(y);
  let sw = 0;
  let l1 = 0;
  let l2 = 0;
  let l3 = 0;
  for (const v of VOWELS) {
    const d2 = (v.x - px) ** 2 + (v.y - py) ** 2;
    if (d2 < 1e-9) return { f1: v.f1, f2: v.f2, f3: v.f3 };
    const w = 1 / d2 ** (POWER / 2);
    sw += w;
    l1 += w * Math.log(v.f1);
    l2 += w * Math.log(v.f2);
    l3 += w * Math.log(v.f3);
  }
  return { f1: Math.exp(l1 / sw), f2: Math.exp(l2 / sw), f3: Math.exp(l3 / sw) };
}

export function nearestVowel(x: number, y: number): Vowel {
  let best = VOWELS[0]!;
  let bd = Infinity;
  for (const v of VOWELS) {
    const d = (v.x - x) ** 2 + (v.y - y) ** 2;
    if (d < bd) {
      bd = d;
      best = v;
    }
  }
  return best;
}

export interface Mouth {
  /** 0 (closed) .. 1 (wide open): follows F1. */
  open: number;
  /** 0 (spread lips) .. 1 (pursed): follows a low F2, less so when the jaw is open. */
  round: number;
}

export function mouthShape(f: Formants): Mouth {
  const open = clamp01((f.f1 - 270) / (730 - 270));
  const low = clamp01((1700 - f.f2) / (1700 - 850));
  return { open, round: low * (1 - 0.6 * open) };
}

const smooth = (a: number, b: number, v: number): number => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The Auto puck at `t` seconds: rests on each chord's vowel, then glides to the next. Loops over LOOP_S. */
export function autoPuck(t: number): { x: number; y: number } {
  const tt = ((t % LOOP_S) + LOOP_S) % LOOP_S;
  const k = Math.floor(tt / CHORD_S);
  const f = tt / CHORD_S - k;
  const at = (l: Letter): Vowel => VOWELS.find((v) => v.letter === l)!;
  const a = at(PROGRESSION[k]!.vowel);
  const b = at(PROGRESSION[(k + 1) % PROGRESSION.length]!.vowel);
  const g = smooth(0.45, 1, f);
  // The wobble is periodic in LOOP_S so the loop point has no jump.
  const w = (2 * Math.PI * tt) / LOOP_S;
  return {
    x: clamp01(a.x + (b.x - a.x) * g + 0.03 * Math.sin(w * 7)),
    y: clamp01(a.y + (b.y - a.y) * g + 0.025 * Math.cos(w * 5)),
  };
}
