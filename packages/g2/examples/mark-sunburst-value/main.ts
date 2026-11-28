// Sunburst value field
import { Runtime, corelib, extend, type Chart } from '@antv/g2';
import { plotlib } from '@antv/g2-extension-plot';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const PlotChart = extend(Runtime, { ...corelib(), ...plotlib() });

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new PlotChart({ container: stage.container, autoFit: true, theme: 'classicDark' }) as unknown as Chart);
      chart.options({
        type: 'sunburst',
        data: {
          value: {
            name: 'root',
            children: [
              { name: 'Group 1', children: [{ name: 'Group 1-1', count: 100 }, { name: 'Group 1-2', count: 120 }] },
              { name: 'Group 2', children: [{ name: 'Group 2-1' }, { name: 'Group 2-2', count: 190 }] },
              { name: 'Group 3', count: 90 },
            ],
          },
        },
        encode: { value: 'count' },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
