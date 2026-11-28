// Unemployment by industry as a streamgraph: stacked areas centred on zero by symmetryY
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const shapes = ['smooth', 'area', 'vh', 'hvh'] as const;

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('unemployment-by-industry.csv'); // date, industry, unemployed

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (shape: (typeof shapes)[number]) => {
      chart.options({
        type: 'area',
        data,
        encode: { x: 'date', y: 'unemployed', color: 'industry', shape },
        // stackY piles the industries up; symmetryY then shifts each stack so it is centred on 0.
        transform: [{ type: 'stackY' }, { type: 'symmetryY' }],
        scale: { color: { palette: 'spectral' } },
        axis: { y: false, x: { title: false } },
        legend: stage.preview ? false : { color: { position: 'right', maxRows: 14 } },
        animate: { enter: { type: 'pathIn', duration: 1600 } },
        tooltip: { title: (d: any) => d.date.toISOString().slice(0, 7) },
      });
      return chart.render();
    };

    if (stage.bar) select(stage.bar, 'shape', shapes, 'smooth', (v) => draw(v));
    await draw('smooth');
  });

export default mount;
