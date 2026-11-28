// Total deaths per year from natural disasters on a log y scale
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rows = (await csv('disasters.csv')).filter((d) => d.Entity === 'Earthquake' && d.Deaths > 0);
      const draw = (base: number) => {
        chart.options({
          type: 'line',
          data: rows,
          encode: { x: 'Year', y: 'Deaths' },
          scale: { y: { type: 'log', base, domainMin: 1, nice: true } },
          style: { lineWidth: 2 },
          axis: { y: { title: 'earthquake deaths' } },
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'base', ['2', '10', '100'] as const, '10', (v) => void draw(Number(v)));
      await draw(10);
      if (stage.preview) stage.every(1200, (i) => draw([2, 10, 100][i % 3]!));
    },
  );

export default mount;
