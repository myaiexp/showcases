// Locale Lab: languages, string ids, fonts, policies and widths
import { SANS } from '../../shared/fonts.ts';

export const LANGS = [
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'de', short: 'DE', name: 'Deutsch' },
  { code: 'fi', short: 'FI', name: 'Suomi' },
  { code: 'fr', short: 'FR', name: 'Français' },
  { code: 'pl', short: 'PL', name: 'Polski' },
  { code: 'el', short: 'EL', name: 'Ελληνικά' },
] as const;
export type Lang = (typeof LANGS)[number]['code'];
export type Copy = Record<string, string | string[]>;

export type Policy = 'truncate' | 'button' | 'balance' | 'clamp' | 'badges';
export interface Spec {
  id: string;
  label: string;
  policy: Policy;
  weight: number;
  px: number;
  lh: number;
  maxLines: number;
  /** Text width the label gets, from the phone's screen width. */
  width: (screen: number) => number;
  /** Button font sizes, largest first. */
  sizes?: number[];
}

/** Chip box: padding 8 + border 1 on each side, the same numbers the CSS uses. */
export const CHIP_EXTRA = 18;
export const CHIP_GAP = 6;
export const SCREEN_PAD = 16;
export const CARD_PAD = 14;
export const BTN_PAD = [14, 10] as const;

const inner = (s: number): number => s - 2 * SCREEN_PAD;
const card = (s: number): number => inner(s) - 2 * CARD_PAD;
const full = (s: number): number => card(s) - 2 * BTN_PAD[0];
const half = (s: number): number => (card(s) - 8) / 2 - 2 * BTN_PAD[1];
const BTN = [15, 14, 13, 12, 11];

const mk = (id: string, label: string, policy: Policy, weight: number, px: number, lh: number, maxLines: number, width: Spec['width'], sizes?: number[]): Spec => ({ id, label, policy, weight, px, lh, maxLines, width, sizes });

export const SPECS: Spec[] = [
  mk('title', 'Title bar', 'truncate', 600, 17, 22, 1, (s) => s - 88),
  ...[1, 2, 3, 4].map((n) => mk(`tab${n}`, `Tab ${n}`, 'truncate', 600, 12, 16, 1, (s) => s / 4 - 8)),
  mk('eyebrow', 'Departure', 'clamp', 600, 12, 16, 1, card),
  mk('cardTitle', 'Trip title', 'balance', 700, 22, 27, 3, card),
  mk('desc', 'Description', 'clamp', 400, 14, 21, 3, card),
  mk('badges', 'Badges', 'badges', 600, 12, 22, 3, card),
  mk('btn1', 'Button 1', 'button', 600, 15, 19, 2, full, BTN),
  mk('btn2', 'Button 2', 'button', 600, 15, 19, 2, half, BTN),
  mk('btn3', 'Button 3', 'button', 600, 15, 19, 2, half, BTN),
  mk('setHeading', 'Settings head', 'clamp', 700, 13, 18, 1, inner),
  ...[1, 2, 3, 4].map((n) => mk(`set${n}`, `Setting ${n}`, 'clamp', 500, 15, 20, 2, (s) => inner(s) - 32)),
  ...[1, 2, 3, 4].map((n) => mk(`hint${n}`, `Hint ${n}`, 'clamp', 400, 12, 17, 2, (s) => inner(s) - 32)),
];

export const fontOf = (spec: Spec, px = spec.px): string => `${spec.weight} ${px}px ${SANS}`;
export const OUTCOMES = ['fits', 'shrunk', 'wrapped', 'truncated', 'clamped'] as const;
export type Outcome = (typeof OUTCOMES)[number];
export const MIN_SCREEN = 260;
export const MAX_SCREEN = 480;
