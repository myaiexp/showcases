// The marquee's 5 x 7 bulb bitmaps: one string per row, 'o' is a bulb, '.' an empty socket
//
// Glyphs may be narrower than five columns ('!' is one bulb wide). Lowercase letters share the
// capital's bitmap, the German letters the plain letter's, and punctuation the sign never needs
// shares one hollow-lozenge placeholder so every FIGfont code point exists.

export const ROWS = 7;

const GLYPHS: Record<string, string[]> = {
  A: ['.ooo.', 'o...o', 'o...o', 'ooooo', 'o...o', 'o...o', 'o...o'],
  B: ['oooo.', 'o...o', 'o...o', 'oooo.', 'o...o', 'o...o', 'oooo.'],
  C: ['.ooo.', 'o...o', 'o....', 'o....', 'o....', 'o...o', '.ooo.'],
  D: ['oooo.', 'o...o', 'o...o', 'o...o', 'o...o', 'o...o', 'oooo.'],
  E: ['ooooo', 'o....', 'o....', 'oooo.', 'o....', 'o....', 'ooooo'],
  F: ['ooooo', 'o....', 'o....', 'oooo.', 'o....', 'o....', 'o....'],
  G: ['.ooo.', 'o...o', 'o....', 'o.ooo', 'o...o', 'o...o', '.oooo'],
  H: ['o...o', 'o...o', 'o...o', 'ooooo', 'o...o', 'o...o', 'o...o'],
  I: ['ooooo', '..o..', '..o..', '..o..', '..o..', '..o..', 'ooooo'],
  J: ['..ooo', '...o.', '...o.', '...o.', '...o.', 'o..o.', '.oo..'],
  K: ['o...o', 'o..o.', 'o.o..', 'oo...', 'o.o..', 'o..o.', 'o...o'],
  L: ['o....', 'o....', 'o....', 'o....', 'o....', 'o....', 'ooooo'],
  M: ['o...o', 'oo.oo', 'o.o.o', 'o.o.o', 'o...o', 'o...o', 'o...o'],
  N: ['o...o', 'oo..o', 'o.o.o', 'o..oo', 'o...o', 'o...o', 'o...o'],
  O: ['.ooo.', 'o...o', 'o...o', 'o...o', 'o...o', 'o...o', '.ooo.'],
  P: ['oooo.', 'o...o', 'o...o', 'oooo.', 'o....', 'o....', 'o....'],
  Q: ['.ooo.', 'o...o', 'o...o', 'o...o', 'o.o.o', 'o..o.', '.oo.o'],
  R: ['oooo.', 'o...o', 'o...o', 'oooo.', 'o.o..', 'o..o.', 'o...o'],
  S: ['.oooo', 'o....', 'o....', '.ooo.', '....o', '....o', 'oooo.'],
  T: ['ooooo', '..o..', '..o..', '..o..', '..o..', '..o..', '..o..'],
  U: ['o...o', 'o...o', 'o...o', 'o...o', 'o...o', 'o...o', '.ooo.'],
  V: ['o...o', 'o...o', 'o...o', 'o...o', 'o...o', '.o.o.', '..o..'],
  W: ['o...o', 'o...o', 'o...o', 'o.o.o', 'o.o.o', 'oo.oo', 'o...o'],
  X: ['o...o', 'o...o', '.o.o.', '..o..', '.o.o.', 'o...o', 'o...o'],
  Y: ['o...o', 'o...o', '.o.o.', '..o..', '..o..', '..o..', '..o..'],
  Z: ['ooooo', '....o', '...o.', '..o..', '.o...', 'o....', 'ooooo'],
  '0': ['.ooo.', 'o...o', 'o..oo', 'o.o.o', 'oo..o', 'o...o', '.ooo.'],
  '1': ['..o..', '.oo..', '..o..', '..o..', '..o..', '..o..', '.ooo.'],
  '2': ['.ooo.', 'o...o', '....o', '...o.', '..o..', '.o...', 'ooooo'],
  '3': ['oooo.', '....o', '....o', '.ooo.', '....o', '....o', 'oooo.'],
  '4': ['...o.', '..oo.', '.o.o.', 'o..o.', 'ooooo', '...o.', '...o.'],
  '5': ['ooooo', 'o....', 'oooo.', '....o', '....o', 'o...o', '.ooo.'],
  '6': ['.ooo.', 'o....', 'o....', 'oooo.', 'o...o', 'o...o', '.ooo.'],
  '7': ['ooooo', '....o', '...o.', '..o..', '.o...', '.o...', '.o...'],
  '8': ['.ooo.', 'o...o', 'o...o', '.ooo.', 'o...o', 'o...o', '.ooo.'],
  '9': ['.ooo.', 'o...o', 'o...o', '.oooo', '....o', '....o', '.ooo.'],
  ' ': ['..', '..', '..', '..', '..', '..', '..'],
  '!': ['o', 'o', 'o', 'o', 'o', '.', 'o'],
  '.': ['.', '.', '.', '.', '.', '.', 'o'],
  ',': ['..', '..', '..', '..', '.o', '.o', 'o.'],
  ':': ['.', 'o', '.', '.', '.', 'o', '.'],
  ';': ['..', '.o', '..', '..', '.o', '.o', 'o.'],
  "'": ['o', 'o', 'o', '.', '.', '.', '.'],
  '"': ['o.o', 'o.o', 'o.o', '...', '...', '...', '...'],
  '-': ['...', '...', '...', 'ooo', '...', '...', '...'],
  '_': ['.....', '.....', '.....', '.....', '.....', '.....', 'ooooo'],
  '=': ['.....', '.....', 'ooooo', '.....', 'ooooo', '.....', '.....'],
  '+': ['.....', '..o..', '..o..', 'ooooo', '..o..', '..o..', '.....'],
  '*': ['.....', 'o.o.o', '.ooo.', 'ooooo', '.ooo.', 'o.o.o', '.....'],
  '?': ['.ooo.', 'o...o', '....o', '...o.', '..o..', '.....', '..o..'],
  '&': ['.oo..', 'o..o.', 'o.o..', '.o...', 'o.o.o', 'o..o.', '.oo.o'],
  '/': ['....o', '....o', '...o.', '..o..', '.o...', 'o....', 'o....'],
  '\\': ['o....', 'o....', '.o...', '..o..', '...o.', '....o', '....o'],
  '(': ['..o', '.o.', 'o..', 'o..', 'o..', '.o.', '..o'],
  ')': ['o..', '.o.', '..o', '..o', '..o', '.o.', 'o..'],
  '[': ['ooo', 'o..', 'o..', 'o..', 'o..', 'o..', 'ooo'],
  ']': ['ooo', '..o', '..o', '..o', '..o', '..o', 'ooo'],
  '<': ['...o', '..o.', '.o..', 'o...', '.o..', '..o.', '...o'],
  '>': ['o...', '.o..', '..o.', '...o', '.o..', '..o.', 'o...'],
  '#': ['.o.o.', '.o.o.', 'ooooo', '.o.o.', 'ooooo', '.o.o.', '.o.o.'],
  '%': ['oo..o', 'oo..o', '...o.', '..o..', '.o...', 'o..oo', 'o..oo'],
  '|': ['o', 'o', 'o', 'o', 'o', 'o', 'o'],
  '^': ['..o..', '.o.o.', 'o...o', '.....', '.....', '.....', '.....'],
  '~': ['.....', '.....', '.oo.o', 'o.oo.', '.....', '.....', '.....'],
  '`': ['o..', '.o.', '...', '...', '...', '...', '...'],
  '{': ['..oo', '.o..', '.o..', 'o...', '.o..', '.o..', '..oo'],
  '}': ['oo..', '..o.', '..o.', '...o', '..o.', '..o.', 'oo..'],
  '@': ['.ooo.', 'o...o', 'o.ooo', 'o.o.o', 'o.ooo', 'o....', '.ooo.'],
  $: ['..o..', '.oooo', 'o.o..', '.ooo.', '..o.o', 'oooo.', '..o..'],
};

/** Every code point a FIGfont must define, in file order (ASCII 32..126, then the German letters). */
export const REQUIRED: readonly number[] = [
  ...Array.from({ length: 95 }, (_, i) => i + 32),
  196, 214, 220, 228, 246, 252, 223,
];

const GERMAN: Record<number, string> = { 196: 'A', 214: 'O', 220: 'U', 228: 'A', 246: 'O', 252: 'U', 223: 'B' };

/** The bitmap (rows of '.' and 'o') for a code point; every required code point has one. */
export function bitmapFor(code: number): string[] {
  const ch = GERMAN[code] ?? String.fromCharCode(code);
  return GLYPHS[ch] ?? GLYPHS[ch.toUpperCase()] ?? GLYPHS['?']!;
}

/** The characters a reader may type into the title: letters, digits and basic punctuation. */
export const ALLOWED = /[A-Z0-9 !?.,:'"&+\-/()]/;

/** Upper-cases, drops what the sign cannot show and squeezes spaces; at most `max` characters. */
export function cleanTitle(raw: string, max = 40): string {
  const kept = [...raw.toUpperCase()].filter((c) => ALLOWED.test(c)).join('');
  return kept.replace(/\s{2,}/g, ' ').replace(/^\s+/, '').slice(0, max);
}
