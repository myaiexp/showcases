// A pie that becomes a donut
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [
        { category: 'Action', value: 40 }, { category: 'Strategy', value: 25 },
        { category: 'Sports', value: 20 }, { category: 'Other', value: 15 },
      ];
      const draw = (innerRadius: number, startAngle: number) => {
        chart.options({
          type: 'interval',
          data,
          encode: { y: 'value', color: 'category' },
          transform: [{ type: 'stackY' }],
          coordinate: { type: 'theta', innerRadius, startAngle, endAngle: startAngle + Math.PI * 2 },
          style: { stroke: '#111', lineWidth: 1 },
          labels: [{ text: 'category', radius: 0.8, fill: '#fff', fontSize: stage.preview ? 10 : 12 }],
          legend: false,
        });
        return chart.render();
      };
      let inner = 0.5;
      let start = -Math.PI / 2;
      if (stage.bar) {
        slider(stage.bar, 'innerRadius', [0, 0.9, 0.05], inner, (v) => void draw((inner = v), start));
        slider(stage.bar, 'startAngle (deg)', [-180, 180, 10], -90, (v) => void draw(inner, (start = (v * Math.PI) / 180)));
      }
      await draw(inner, start);
    },
  );

export default mount;
