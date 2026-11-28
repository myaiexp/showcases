// Chord diagram
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const flows: [string, string, number][] = [
        ['Beijing', 'Shanghai', 100], ['Beijing', 'Guangzhou', 80], ['Beijing', 'Shenzhen', 60],
        ['Shanghai', 'Beijing', 70], ['Shanghai', 'Guangzhou', 90], ['Shanghai', 'Shenzhen', 50],
        ['Guangzhou', 'Beijing', 40], ['Guangzhou', 'Shanghai', 85], ['Guangzhou', 'Shenzhen', 120],
        ['Shenzhen', 'Beijing', 35], ['Shenzhen', 'Shanghai', 45], ['Shenzhen', 'Guangzhou', 110],
      ];
      chart.options({
        type: 'chord',
        data: { value: { links: flows.map(([source, target, value]) => ({ source, target, value })) } },
        layout: { nodeWidthRatio: 0.05 },
        scale: { color: { type: 'ordinal', range: ['#5B8FF9', '#5AD8A6', '#F6BD16', '#E86452'] } },
        style: { labelFontSize: stage.preview ? 9 : 12, labelFill: '#e8e8e8', linkFillOpacity: 0.6 },
        interaction: { elementHighlight: { background: true } },
      });
      await chart.render();
    },
  );

export default mount;
