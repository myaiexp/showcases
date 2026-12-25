// Text patterns for code a package must take from src/ instead of writing again

/** Its own copy of mulberry32, which src/random.ts exports as `seeded`. */
export const pastesSeeded = (src: string): boolean => /0x6d2b79f5|\b1831565813\b/i.test(src);

/** A generator from src/random.ts under an alias, or a function of its own called seeded, rng or prng. */
export const renamesSeeded = (src: string): boolean => /\bseeded\w* as \w|\bfunction (?:seeded|p?rng)\b/.test(src);

/** The stage chrome's control bar style, or a control wrapper that only fills in label and signal. */
export const pastesStage = (src: string): boolean =>
  /flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px|\{ \.\.\.\w+, label, signal\b/.test(src);

/** What a hand-written header starts with: the GLB magic number, or RIFF as a string or a number. */
export const writesFormatHeader = (src: string): boolean =>
  /0x46546[cC]67|(['"`])RIFF(?:\1|\S{4}WAVE)|0x52494646|0x46464952/.test(src);
