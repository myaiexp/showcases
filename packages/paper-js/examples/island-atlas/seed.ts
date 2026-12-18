// Seeded random numbers and invented place names built from syllables

export type Rand = () => number;

/** mulberry32: a small seeded generator, so one seed always draws the same island. */
export function rng(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const START = ['Ar', 'Bel', 'Cor', 'Dun', 'Esk', 'Fal', 'Gor', 'Hal', 'Ivar', 'Kar', 'Lun', 'Mar', 'Nor', 'Ost', 'Pel', 'Ros', 'Sav', 'Tor', 'Val', 'Wen'];
const MIDDLE = ['a', 'e', 'o', 'an', 'el', 'or', 'i', 'en', 'ad', 'in'];
const END = ['ia', 'ora', 'mere', 'holm', 'ay', 'ith', 'ena', 'und', 'os', 'ar', 'ey', 'ove'];

const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;

/** An invented name of two or three syllables, e.g. "Corvelia". */
export function placeName(rand: Rand): string {
  const mid = rand() < 0.6 ? pick(rand, MIDDLE) : '';
  const name = pick(rand, START) + mid + pick(rand, END);
  return name.replace(/(.)\1\1+/g, '$1$1');
}
