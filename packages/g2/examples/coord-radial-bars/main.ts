// Survey answers as arcs that grow around the centre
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
      const draw = (innerRadius: number, endAngle: number) => {
        chart.options({
          type: 'interval',
          data: [
            { question: 'Question 1', percent: 0.21 }, { question: 'Question 2', percent: 0.4 },
            { question: 'Question 3', percent: 0.49 }, { question: 'Question 4', percent: 0.52 },
            { question: 'Question 5', percent: 0.53 }, { question: 'Question 6', percent: 0.84 },
            { question: 'Question 7', percent: 1.0 }, { question: 'Question 8', percent: 1.2 },
          ],
          encode: { x: 'question', y: 'percent', color: 'percent' },
          coordinate: { type: 'radial', innerRadius, endAngle },
          style: { stroke: '#111' },
          scale: { color: { range: '#BAE7FF-#1890FF-#0050B3' } },
          axis: { y: { tickFilter: (_: any, i: number) => i !== 0 }, x: { label: !stage.preview } },
          legend: false,
        });
        return chart.render();
      };
      let inner = 0.1;
      let end = Math.PI;
      if (stage.bar) {
        slider(stage.bar, 'innerRadius', [0, 0.7, 0.05], inner, (v) => void draw((inner = v), end));
        slider(stage.bar, 'endAngle (deg)', [90, 360, 15], 180, (v) => void draw(inner, (end = (v * Math.PI) / 180)));
      }
      await draw(inner, end);
    },
  );

export default mount;
