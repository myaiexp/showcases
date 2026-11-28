// A slimmer chart class from Runtime and corelib: extend() adds only the marks you import
import { corelib, extend, Runtime } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

// Runtime renders nothing on its own; extend() adds a library of marks, transforms, scales and
// the chart API for them. corelib leaves out geo, graph and plot marks, so a bundle that never
// imports Chart tree-shakes them away.
const CoreChart = extend(Runtime, corelib());

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('seattle-weather.csv');

    const chart = new CoreChart({ container: stage.container, autoFit: true, theme: 'classicDark' });
    stage.onCleanup(() => chart.destroy());
    chart.options({
      type: 'cell',
      data,
      encode: { x: (d: any) => d.date.getUTCDate(), y: (d: any) => d.date.getUTCMonth() + 1, color: 'temp_max' },
      transform: [{ type: 'group', color: 'max' }],
      scale: { color: { type: 'sequential', palette: 'inferno' } },
      style: { inset: 0.5 },
      axis: { x: { title: 'day of month' }, y: { title: 'month' } },
      legend: stage.preview ? false : { color: { title: 'max high (°C)' } },
    });
    await chart.render();
  });

export default mount;
