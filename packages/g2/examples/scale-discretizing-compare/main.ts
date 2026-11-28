// One skewed series of values on a cell grid, colored by a scale you pick
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const values = (await json<number[]>('salary.json')).map((salary) => ({ salary }));
      const kinds = ['quantize', 'quantile', 'threshold'] as const;
      const draw = (kind: (typeof kinds)[number]) => {
        const color =
          kind === 'threshold'
            ? { type: 'threshold' as const, domain: [30000, 80000], range: ['#4dabf7', '#ffd43b', '#ff6b6b'] }
            : { type: kind, range: ['#4dabf7', '#ffd43b', '#ff6b6b'] };
        chart.options({
          type: 'cell',
          data: values,
          encode: { y: (_: any, i: number) => (i % 5) + 1, x: (_: any, i: number) => ((i / 5) | 0) + 1, color: 'salary' },
          scale: { color },
          style: { stroke: '#000', inset: 2 },
          legend: stage.preview ? false : { color: { length: 400, labelFormatter: '.0s' } },
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'color scale', kinds, 'quantize', (v) => void draw(v));
      await draw('quantize');
      if (stage.preview) stage.every(1500, (i) => draw(kinds[i % kinds.length]!));
    },
  );

export default mount;
