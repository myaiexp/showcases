// The chart's annotations: peak, trough, the loss between them, and where streaming passed downloads
import * as d3 from 'd3';
import { PALETTE, percent, short } from './data.ts';
import { type Frame, motion } from './frame.ts';
import { type Facts, type Series, type View, yearOf } from './story.ts';

type G = d3.Selection<SVGGElement, undefined, null, undefined>;
type Mark = d3.Selection<SVGElement, undefined, null, undefined>;

/** Which marks each view shows. */
const SHOWN: Partial<Record<View, string[]>> = {
  peak: ['vp', 'dp', 'tp'],
  fall: ['hp', 'bk', 'dp', 'dt', 'tp', 'tt', 'tl', 'ts'],
  return: ['dx', 'lx', 'tx'],
};

const MINUS = '\u2212';

export interface Notes {
  update(frame: Frame): void;
}

export function createNotes(plot: G, s: Series, f: Facts): Notes {
  const g = plot.append('g').attr('class', 'notes');
  const marks: Record<string, Mark> = {};
  const mark = (tag: string, key: string): Mark => {
    marks[key]! = g.append(tag).attr('class', `n-${key}`) as unknown as Mark;
    return marks[key]!;
  };
  for (const k of ['vp', 'hp', 'bk', 'lx']) mark('line', k);
  const dp = mark('circle', 'dp').attr('r', 4.5).attr('fill', PALETTE.Disc);
  const dt = mark('circle', 'dt').attr('r', 4.5).attr('fill', '#e8e6f0');
  const dx = mark('circle', 'dx').attr('r', 4.5).attr('fill', PALETTE.Streaming);
  const [tp, tt, tx, tl, ts] = ['tp', 'tt', 'tx', 'tl', 'ts'].map((k) => mark('text', k)) as [Mark, Mark, Mark, Mark, Mark];
  tl.text(`${MINUS}${short(f.loss)}`).attr('text-anchor', 'end');
  ts.text(`${MINUS}${percent(f.lossShare)} of the peak`).attr('text-anchor', 'end');
  tp.text(`${f.peak.year} \u00b7 ${short(f.peak.value)}`);
  tt.text(`${f.trough.year} \u00b7 ${short(f.trough.value)}`);
  tx.text(`${f.crossover}: streaming passes downloads`);
  const xo = f.crossover === null ? -1 : s.years.findIndex((d) => yearOf(d) === f.crossover);

  return {
    update(frame) {
      const { x, y, layout: l, view, animate } = frame;
      const w = l.plot.w;
      const px = x(s.years[f.peak.index]!);
      const py = y(f.peak.value);
      const qx = x(s.years[f.trough.index]!);
      const qy = y(f.trough.value);
      const anchor = (v: number): string => (v < 70 ? 'start' : v > w - 70 ? 'end' : 'middle');
      const pos: Record<string, Record<string, number>> = {
        vp: { x1: px, x2: px, y1: py, y2: l.plot.h },
        hp: { x1: px, x2: qx, y1: py, y2: py },
        bk: { x1: qx, x2: qx, y1: py, y2: qy },
        dp: { cx: px, cy: py },
        dt: { cx: qx, cy: qy },
        tp: { x: px, y: py - 11 },
        tt: { x: qx, y: qy - 11 },
        tl: { x: qx - 10, y: (py + qy) / 2 - 2 },
        ts: { x: qx - 10, y: (py + qy) / 2 + 14 },
      };
      tp.attr('text-anchor', anchor(px));
      tt.attr('text-anchor', anchor(qx));
      if (xo >= 0) {
        const cx = x(s.years[xo]!);
        const cy = y(s.total[xo]!);
        Object.assign(pos, { dx: { cx, cy }, lx: { x1: cx, x2: cx, y1: cy - 6, y2: cy - 30 }, tx: { x: cx, y: cy - 36 } });
        tx.attr('text-anchor', cx > w * 0.55 ? 'end' : 'start');
      }
      const on = new Set(SHOWN[view] ?? []);
      // One transition per mark: a second 'view' transition on the same element would drop the first.
      for (const [key, sel] of Object.entries(marks)) {
        const m = motion(sel, animate);
        for (const [k, v] of Object.entries({ ...pos[key]!, opacity: on.has(key) ? 1 : 0 })) m.attr(k, v);
      }
    },
  };
}
