// Music Box: the fifteen tines, the original tune pinned on the cylinder, and the palette
export const TINE_NAMES = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F6', 'G6', 'A6', 'B6', 'C7'] as const;

/** How far each tine was filed off true pitch, in cents: no two quite agree, like a hand-tuned comb. */
export const CENTS = [-4, 3, -2, 5, -3, 2, -5, 4, -1, 3, -4, 2, -3, 5, -2] as const;

export const TUNE_NAME = 'Little Lanterns';

/**
 * [step, tine] pairs on a 2-bar, 16th-note cylinder (32 steps). An arpeggio under a tune, over
 * C, Am, F, G: the last chord leans back onto the first, so the loop never seems to restart.
 */
export const TUNE: readonly (readonly [number, number])[] = [
  // arpeggio: C, Am | F, G
  [0, 0], [2, 2], [4, 4], [6, 2], [8, 5], [10, 7], [12, 9], [14, 7],
  [16, 3], [18, 5], [20, 7], [22, 5], [24, 4], [26, 6], [28, 8], [30, 6],
  // tune
  [0, 11], [3, 9], [6, 11], [8, 12], [11, 14], [12, 12], [14, 11],
  [16, 12], [19, 10], [22, 12], [24, 13], [27, 11], [29, 8],
];

export const P = {
  woodA: '#4d2e19',
  woodB: '#2b180c',
  velvetA: '#521624',
  velvetB: '#260a11',
  brassHi: '#fbe9b0',
  brassLit: '#e8c36c',
  brass: '#c8963f',
  brassMid: '#9a6a24',
  brassDark: '#573710',
  brassDeep: '#2f1c07',
  steel: '#d7d9d6',
  steelDark: '#7f8483',
  paper: '#eadfc4',
  paperInk: '#6b5532',
  ember: '#ff9a3c',
  glow: '#ffe3a1',
  ink: '#2a190a',
} as const;

export const SERIF = "'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif";
