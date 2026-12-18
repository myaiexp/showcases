// The note's invented text, its inks, its digit skeletons and the page-sized constants
export const NOTE_W = 800;
export const NOTE_H = 400;
/** Outer margin of the printed frame; the band's centre line and swing, from the frame's first line. */
export const FRAME_INSET = 11;
export const BAND_MID = 11;
export const BAND_AMP = 8;

export interface Ink {
  name: string;
  /** The main ink: rosette lines, band, numerals. */
  a: string;
  /** The second ink: inner rosettes, the other band family, the corner numeral. */
  b: string;
  paper: string;
  /** A tint of paper toward the ink, for the ground under the engraving. */
  ground: string;
}

export const INKS: readonly Ink[] = [
  { name: 'Verdigris and claret', a: '#17604d', b: '#8c2a3c', paper: '#f1e8cd', ground: '#dfe6c9' },
  { name: 'Indigo and ember', a: '#34308a', b: '#d3601c', paper: '#f2ebd8', ground: '#e0dcea' },
  { name: 'Slate and rose', a: '#2f4559', b: '#b43f62', paper: '#efe9dc', ground: '#dde3e4' },
];

export interface Denomination {
  value: number;
  words: string;
}

export const DENOMS: readonly Denomination[] = [
  { value: 20, words: 'TWENTY LANTERNS' },
  { value: 50, words: 'FIFTY LANTERNS' },
  { value: 100, words: 'ONE HUNDRED LANTERNS' },
  { value: 250, words: 'TWO HUNDRED FIFTY LANTERNS' },
];

export const ISSUER = 'Bank of Ostrel';
export const PLEDGE = 'Pays the bearer on demand, at the lamp-house';
export const SERIAL = 'OL 0419227 K';
export const MICRO = ' THE FREE HARBOUR OF OSTREL \u00b7 PAYABLE IN LANTERNS \u00b7 ';

type Poly = readonly (readonly [number, number])[];

/**
 * Digit skeletons on a 4 x 8 grid, y down: each digit is a few polylines. The numeral stroker
 * widens them and `outline()` turns them into areas (Paper has no glyph outlines).
 */
export const DIGITS: Record<string, readonly Poly[]> = {
  '0': [[[1, 0], [3, 0], [4, 1], [4, 7], [3, 8], [1, 8], [0, 7], [0, 1], [1, 0]], [[0.6, 7.4], [3.4, 0.6]]],
  '1': [[[0.6, 1.8], [2.2, 0], [2.2, 8]], [[0.8, 8], [3.8, 8]]],
  '2': [[[0, 1.4], [1, 0], [3, 0], [4, 1], [4, 2.8], [3.6, 3.8], [0, 8], [4, 8]]],
  '5': [[[4, 0], [0.6, 0], [0.2, 3.7], [2.4, 3.1], [3.7, 3.7], [4, 5], [4, 7], [3, 8], [1, 8], [0, 7]]],
};

export const DIGIT_W = 4;
export const DIGIT_H = 8;
