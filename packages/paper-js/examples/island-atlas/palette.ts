// The chart's inks and papers: parchment, sea blues, sand, land greens and the red route
export const PAPER = '#ecdcb0';
export const PAPER_EDGE = '#cfb98a';
export const INK = '#2b2418';
export const SEA_INK = '#2f4a5c';
export const RED = '#a8281f';
/** The deepest water, behind everything. */
export const DEEP = '#436b86';
/** Depth bands, outermost (deepest) first: offset in chart units, fill. */
export const SEA_BANDS: readonly [number, string][] = [
  [100, '#4d7590'],
  [72, '#628ca4'],
  [48, '#7aa3b6'],
  [30, '#96bac8'],
  [17, '#b7d2d6'],
];
export const SHOAL: readonly [number, string] = [8, '#e8d9ab'];
export const LAND = '#b9b374';
/** Height bands, lowest first: negative offset, fill. */
export const HEIGHTS: readonly [number, string][] = [
  [-13, '#aeb06c'],
  [-28, '#a1a45f'],
  [-45, '#93975a'],
  [-64, '#868850'],
];
export const RIVER = '#4a7690';
