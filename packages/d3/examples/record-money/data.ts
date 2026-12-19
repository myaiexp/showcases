// Authored copy and the palette: each chapter's words are built from the computed facts
import * as d3 from 'd3';
import type { Facts, View } from './story.ts';

/** One colour per format, picked for the material: lacquer purple, tape amber, silver-blue disc... */
export const PALETTE = {
  Vinyl: '#9b72e0',
  Tape: '#e9a63c',
  Disc: '#8db5dc',
  Download: '#58c08b',
  Streaming: '#ff6f61',
  Other: '#7b8296',
} as const;

export const colorOf = (g: string): string => (PALETTE as Record<string, string>)[g] ?? '#888';

/** Each chapter's accent: its kicker, big number and dot. */
export const ACCENT: Record<View, string> = {
  total: '#d6d9e6',
  stack: PALETTE.Tape,
  share: PALETTE.Vinyl,
  peak: PALETTE.Disc,
  fall: '#e2737f',
  return: PALETTE.Streaming,
  explore: PALETTE.Download,
};

/** Names the reader sees, where the table's own are too terse. */
const LABELS: Record<string, string> = { Tape: 'Tapes', Disc: 'Discs', Download: 'Downloads' };
export const labelOf = (g: string): string => LABELS[g] ?? g;

const money = d3.format('.1f');
const pct = d3.format('.0%');
/** Millions to "$22.4 billion". */
export const billions = (m: number): string => `$${money(m / 1000)} billion`;
/** Millions to "$22.4B". */
export const short = (m: number): string => `$${money(m / 1000)}B`;
export const percent = (v: number): string => pct(v);

export interface ChapterCopy {
  title: string;
  body: string;
  stat?: { value: string; label: string };
}

const MINUS = '\u2212';

/** The chapter's headline, text and optional big number; every figure comes from `f`. */
export function copyFor(view: View, f: Facts): ChapterCopy {
  const { peak, trough } = f;
  switch (view) {
    case 'total':
      return {
        title: 'Up, over, down, and back',
        body: `US recorded music earned ${billions(f.firstTotal)} in ${f.first}, ${billions(peak.value)} at its ${peak.year} peak, ${billions(trough.value)} in ${trough.year} and ${billions(f.lastTotal)} in ${f.last}. Every figure is the RIAA's, adjusted for inflation.`,
      };
    case 'stack':
      return {
        title: 'One line, six kinds of product',
        body: 'Split the total by what people bought: vinyl, tapes, discs, downloads, streaming and everything else. The top edge is still the total, and each band is what one format earned that year.',
      };
    case 'share': {
      const lead = (g: string): string => `${pct(f.lead.get(g)!.share)} in ${f.lead.get(g)!.year}`;
      return {
        title: 'Every format hands the money on',
        body: `Divide each year by its own total and the size of the market drops out. Vinyl took ${pct(f.firstShare.get('Vinyl')!)} of ${f.first}. Tapes peaked at ${lead('Tape')}, discs at ${lead('Disc')}, downloads at ${lead('Download')}. By ${f.last}, streaming earned ${pct(f.lastShare.get('Streaming')!)}.`,
      };
    }
    case 'peak':
      return {
        title: `${peak.year}: the high-water mark`,
        body: `Revenue reached ${billions(peak.value)} in ${peak.year}, and discs earned ${pct(f.atPeak.get('Disc')!)} of it. No year before or since has matched it.`,
        stat: { value: short(peak.value), label: `in ${peak.year}` },
      };
    case 'fall': {
      const [worst, drop] = d3.least(f.change, (a, b) => a[1] - b[1]) ?? ['Disc', 0];
      const dl = f.downloadPeak
        ? ` Downloads grew until ${f.downloadPeak}, peaking at ${billions(f.downloadPeakValue)}, ${f.downloadPeakValue < f.loss ? 'less than' : 'more than'} the ${billions(f.loss)} lost.`
        : '';
      return {
        title: `${trough.year - peak.year} years of falling`,
        body: `From ${peak.year} to ${trough.year} revenue lost ${billions(f.loss)}, ${pct(f.lossShare)} of the peak. ${labelOf(worst)} lost the most, ${billions(-drop)}.${dl}`,
        stat: { value: `${MINUS}${short(f.loss)}`, label: `${MINUS}${pct(f.lossShare)} since ${peak.year}` },
      };
    }
    case 'return': {
      const xo = f.crossover ? `Streaming passed downloads in ${f.crossover}. ` : '';
      const whole = f.streamingGain > f.regained ? ', more than the whole recovery' : '';
      return {
        title: 'Streaming turns it round',
        body: `From ${trough.year} to ${f.last} revenue rose ${billions(f.regained)}. ${xo}Streaming added ${billions(f.streamingGain)}${whole}, and by ${f.last} it earned ${pct(f.lastShare.get('Streaming')!)} of everything.`,
        stat: { value: `+${short(f.regained)}`, label: `since ${trough.year}` },
      };
    }
    case 'explore':
      return {
        title: 'Now it is yours',
        body: 'Drag across the strip under the chart to zoom into any stretch of years. Move over the chart, or tap it, to see that year by format.',
      };
  }
}
