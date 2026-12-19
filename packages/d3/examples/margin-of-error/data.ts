// Margin of Error: constants, palette and the authored copy
import * as d3 from 'd3';
import { marginOfError } from './poll.ts';

export const HEADLINE = 'How wrong can a poll be?';
export const CITY_SEED = 4417;
export const POLL_SEED = 90210;
/** The dot plot holds this many polls; the oldest leave first. */
export const MAX_POLLS = 400;
/** The interval strip shows this many of the latest polls. */
export const STRIP_ROWS = 40;
/** Dot-plot bin width, in share (half a percentage point). */
export const BIN_WIDTH = 0.005;
/** The charts show the truth ± this much. */
export const HALF_SPAN = 0.15;
export const FLASH_MS = 400;
/** A Poll x100 runs this many polls per frame. */
export const BATCH_PER_FRAME = 6;

/** Canvas colours (the CSS repeats them for the SVG and HTML). Not red and green: amber and blue. */
export const PALETTE = {
  yes: '#e9a93a',
  no: '#4968b0',
  yesLit: '#ffe3a0',
  noLit: '#a9c2ff',
  ground: '#0d1118',
};

export const fmt = d3.format(',');

/** Where an empty dot plot is explained. */
export type Reason = 'start' | 'n' | 'share' | 'reset';

export function emptyMessage(reason: Reason, n: number): string {
  switch (reason) {
    case 'n':
      return 'New sample size, so the old polls are cleared: polls of different sizes do not compare.';
    case 'share':
      return 'New true share, so the old polls are cleared: they were aiming at a different target.';
    case 'reset':
      return 'Cleared. Poll again to start a new bell.';
    default:
      return `Press Poll to ask ${fmt(n)} voters. Each result drops in here as a dot.`;
  }
}

export const sharePct = (truth: number): number => Math.round(truth * 100);

/** The plain-language margin for this n, and what four times the sample does to it. */
export function say(n: number, truth: number): string {
  const m = marginOfError(truth, n) * 100;
  const m4 = marginOfError(truth, n * 4) * 100;
  const base =
    `Each poll asks ${fmt(n)} of the city\u2019s 10,000 voters. About 19 times in 20 it lands within ` +
    `\u00b1${m.toFixed(1)} points of the true ${sharePct(truth)}%. Ask four times as many, ${fmt(n * 4)}, ` +
    `and the margin roughly halves, to \u00b1${m4.toFixed(1)}.`;
  return n >= 500 ? `${base} (It falls by a little more than half here: polling a fixed city of 10,000 tightens the margin at large samples.)` : base;
}

export const marginText = (n: number, truth: number): string => `\u00b1${(marginOfError(truth, n) * 100).toFixed(1)} pts`;
