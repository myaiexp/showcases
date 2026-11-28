// A calendar of daily highs shaded by a continuous palette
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
      const weather = await csv('seattle-weather.csv');
      const names = ['rainbow', 'viridis', 'reds', 'blues', 'spectral', 'magma'] as const;
      const draw = (palette: (typeof names)[number]) => {
        chart.options({
          type: 'cell',
          data: weather,
          encode: { x: (d: any) => d.date.getUTCDate(), y: (d: any) => d.date.getUTCMonth(), color: 'temp_max' },
          transform: [{ type: 'group', color: 'max' }],
          scale: { color: { palette }, y: { type: 'band' } },
          style: { inset: 1 },
          axis: { y: { labelFormatter: (d: number) => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d] ?? '' } },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'palette', names, 'rainbow', (v) => void draw(v));
      await draw('rainbow');
      if (stage.preview) stage.every(1500, (i) => draw(names[i % names.length]!));
    },
  );

export default mount;
