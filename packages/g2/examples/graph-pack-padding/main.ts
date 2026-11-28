// Circle packing with padding
import { Chart } from '@antv/g2';
import { interpolateHcl } from 'd3';
import { slider } from '../../shared/controls.ts';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = await json('flare.json');
      const draw = (padding: number) => {
        chart.options({
          type: 'pack',
          data: { value: data },
          layout: { padding },
          encode: { value: 'value', color: 'depth' },
          scale: { color: { domain: [0, 5], range: ['hsl(152,80%,80%)', 'hsl(228,30%,40%)'], interpolate: interpolateHcl } },
          style: { labelText: (d: any) => (d.r >= 10 && d.height === 0 ? d.data.name : ''), labelFill: '#101418' },
          axis: false,
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) slider(stage.bar, 'padding', [0, 20, 1], 5, (v) => void draw(v));
      await draw(5);
    },
  );

export default mount;
