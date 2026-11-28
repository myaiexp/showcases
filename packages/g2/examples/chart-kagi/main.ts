// Kagi chart
import { Chart } from '@antv/g2';
import { seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rng = seeded(17);
      let p = 100;
      const prices = Array.from({ length: 300 }, () => (p += (rng() - 0.5) * 6));
      const reversal = 4;
      type Seg = { i: number; a: number; b: number; kind: string };
      const segs: Seg[] = [];
      let dir = 1;
      let from = prices[0] ?? 0;
      let end = from;
      let prevHigh = Infinity;
      let prevLow = -Infinity;
      for (const v of prices) {
        if ((dir === 1 && v >= end) || (dir === -1 && v <= end)) end = v;
        else if (Math.abs(v - end) >= reversal) {
          prevHigh = dir === 1 ? end : prevHigh;
          prevLow = dir === -1 ? end : prevLow;
          segs.push({ i: segs.length, a: from, b: end, kind: end > prevHigh || end < prevLow ? 'yang' : 'yin' });
          from = end;
          end = v;
          dir = -dir;
        }
      }
      const kindOf = (s: Seg, next?: Seg) => (next && Math.max(s.a, s.b) > Math.max(next.a, next.b) ? 'yin' : 'yang');
      const vertical = segs.map((s, i) => ({ x: s.i, x1: s.i, y: s.a, y1: s.b, kind: kindOf(s, segs[i + 1] ?? undefined) }));
      const shoulders = segs.slice(0, -1).map((s) => ({ x: s.i, x1: s.i + 1, y: s.b, y1: s.b, kind: 'yin' }));
      chart.options({
        type: 'view',
        scale: { color: { domain: ['yang', 'yin'], range: ['#ef5350', '#26a69a'] } },
        axis: { x: { title: 'reversal' }, y: { title: 'price' } },
        legend: stage.preview ? false : undefined,
        children: [
          { type: 'link', data: shoulders, encode: { x: ['x', 'x1'], y: ['y', 'y1'], color: 'kind' }, style: { lineWidth: 1 }, tooltip: false },
          { type: 'link', data: vertical, encode: { x: ['x', 'x1'], y: ['y', 'y1'], color: 'kind' }, style: { lineWidth: (d: any) => (d.kind === 'yang' ? 3.5 : 1.2) } },
        ],
      });
      await chart.render();
    },
  );

export default mount;
