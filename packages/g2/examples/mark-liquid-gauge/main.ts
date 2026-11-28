// Liquid gauge
import { Chart } from '@antv/g2';
import { slider } from '../../shared/controls.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const draw = (value: number) => {
        chart.options({ type: 'liquid', data: value, style: { outlineBorder: 4, outlineDistance: 8, waveLength: 128 }, coordinate: {} });
        return chart.render();
      };
      if (stage.bar) slider(stage.bar, 'level', [0, 1, 0.05], 0.3, (v) => void draw(v));
      await draw(0.3);
    },
  );

export default mount;
