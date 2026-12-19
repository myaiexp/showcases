// Robot Puppet: the five mouth shapes, closed paths about the mouth's own origin, that MorphSVG blends between
export type Mood = 'neutral' | 'smile' | 'o' | 'frown' | 'wavy';

export const MOUTH: Record<Mood, string> = {
  neutral: 'M-13 1 C-6 4 6 4 13 1 C6 4.6 -6 4.6 -13 1 Z',
  smile: 'M-19 -3 C-9 -1 9 -1 19 -3 C16 9 8 15 0 15 C-8 15 -16 9 -19 -3 Z',
  o: 'M0 -10 C7 -10 10 -4 10 0 C10 6 6 10 0 10 C-6 10 -10 6 -10 0 C-10 -4 -7 -10 0 -10 Z',
  frown: 'M-16 7 C-10 -5 10 -5 16 7 C9 -1 -9 -1 -16 7 Z',
  wavy: 'M-20 1 C-14 -7 -8 -7 -3 1 C2 8 10 8 20 0 C12 11 2 11 -3 4 C-8 -3 -14 -3 -20 1 Z',
};
