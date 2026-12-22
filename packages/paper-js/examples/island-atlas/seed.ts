// Invented place names built from syllables

export type Rand = () => number;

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
