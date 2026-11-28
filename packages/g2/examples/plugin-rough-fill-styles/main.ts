// Rough fill styles per category
import { Chart } from '@antv/g2';
import { Plugin } from '@antv/g-plugin-rough-canvas-renderer';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark', plugins: [new Plugin()] }));
      const styles = ['hachure', 'solid', 'zigzag', 'cross-hatch', 'dots', 'dashed', 'zigzag-line'];
      chart.options({
        type: 'interval',
        data: styles.map((name, i) => ({ name, value: 30 + ((i * 37) % 50) })),
        encode: { x: 'name', y: 'value', color: 'name' },
        scale: { color: { range: styles } },
        style: { fill: '#e8e8e8', stroke: '#e8e8e8', strokeWidth: 3, colorAttribute: 'fillStyle' },
        axis: { x: { title: false, labelAutoRotate: false, labelFontSize: stage.preview ? 7 : 11 } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
