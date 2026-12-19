// Word Breakout: the five paragraphs that become walls (a *starred* word is a power word)
export type LevelText = { title: string; words: string[]; power: Set<number> };

const RAW: Array<[string, string]> = [
  [
    'A wall of words',
    'Every *sentence* is a small wall. We build it from nouns and habits, one word laid on another, and then we wonder why nobody can get through. A good reader carries a hammer. She does not break the wall for fun, but to find out what it was hiding, and whether the *meaning* was ever really inside.',
  ],
  [
    'The footnote',
    'A fox once found a very small footnote at the bottom of a very large page. It was *humble*, but it knew every secret the chapter had skipped. The fox read it twice, grinned, and carried it home. Since then the page has felt lighter, and the footnote has never again been asked to stay quiet.',
  ],
  [
    'Margins',
    'Margins are where a page *breathes*. Without them the words would crowd the edge, afraid to fall off. So the printer leaves a little white, a promise that something will always remain unsaid. Readers learn to love that silence. They scribble in it, argue with it, and sometimes fill it entirely.',
  ],
  [
    'The long word',
    'Somewhere inside the dictionary lives a very long word that nobody uses. It has *seventeen* syllables, three silent letters and a terrible temper. Children whisper it in the dark. Scholars pretend it does not exist. Yet every spring it stretches, yawns, and quietly makes room for one more letter.',
  ],
  [
    'Last page',
    'At the end of the book the words begin to leave. First the adjectives, then the verbs, then the tired old nouns, until only a full *stop* remains. It sits there, round and patient, like a ball waiting to roll. Close the cover gently. Somewhere a new sentence is already starting to grow.',
  ],
];

export const TEXTS: LevelText[] = RAW.map(([title, raw]) => {
  const power = new Set<number>();
  const words = raw.split(' ').map((w, i) => {
    if (w.includes('*')) power.add(i);
    return w.replaceAll('*', '');
  });
  return { title, words, power };
});

/** The text for a level (1-based); the five rotate. */
export const textFor = (level: number): LevelText => TEXTS[(level - 1) % TEXTS.length]!;
