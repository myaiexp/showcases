// Sunburst chart
import { Runtime, corelib, extend, type Chart } from '@antv/g2';
import { plotlib } from '@antv/g2-extension-plot';
import { json } from '../../shared/data.ts';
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
        data: { value: await json('flare.json') },
        encode: { value: 'value' },
        animate: { enter: { type: 'waveIn' } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
