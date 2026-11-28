// Circle packing chart
import { Chart } from '@antv/g2';
import { interpolateHcl } from 'd3';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'pack',
        data: { value: await json('flare.json') },
        encode: { value: 'value', color: 'depth' },
        scale: { color: { domain: [0, 5], range: ['hsl(152,80%,80%)', 'hsl(228,30%,40%)'], interpolate: interpolateHcl } },
        style: { labelText: (d: any) => (d.r >= 10 && d.height === 0 ? d.data.name : ''), labelFontSize: 8, labelFill: '#101418' },
        legend: { color: false },
        tooltip: { title: (d: any) => d.data.name, items: [{ field: 'value', name: 'Size' }] },
      });
      await chart.render();
    },
  );

export default mount;
