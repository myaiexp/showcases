// An area that changes shape when its data changes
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
      const weather = (await csv('seattle-weather.csv')).slice(0, 120);
      const fields = ['temp_max', 'temp_min', 'wind', 'precipitation'] as const;
      const draw = (field: (typeof fields)[number]) => {
        chart.options({
          type: 'area',
          data: weather,
          encode: { x: 'date', y: field },
          scale: { y: { zero: true, nice: true } },
          style: { fillOpacity: 0.5 },
          animate: { update: { type: 'morphing', duration: 900 } },
          axis: { y: { title: field } },
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'field', fields, 'temp_max', (v) => void draw(v));
      await draw('temp_max');
      stage.every(2000, (i) => draw(fields[i % fields.length]!));
    },
  );

export default mount;
