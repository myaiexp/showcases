// Sankey diagram of site traffic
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
        ['Search', 'Home', 420], ['Social', 'Home', 180], ['Direct', 'Home', 260], ['Search', 'Blog', 210], ['Social', 'Blog', 160],
        ['Home', 'Product', 380], ['Home', 'Pricing', 240], ['Home', 'Exit', 240], ['Blog', 'Product', 150], ['Blog', 'Exit', 220],
        ['Product', 'Pricing', 210], ['Product', 'Exit', 320], ['Pricing', 'Sign up', 260], ['Pricing', 'Exit', 190],
      ];
      chart.options({
        type: 'sankey',
        data: { value: { links: flows.map(([source, target, value]) => ({ source, target, value })) } },
        layout: { nodeAlign: 'center', nodePadding: 0.03 },
        style: { labelSpacing: 3, labelFontWeight: 'bold', labelFontSize: stage.preview ? 8 : 11, labelFill: '#e8e8e8', nodeStrokeWidth: 1.2, linkFillOpacity: 0.4 },
      });
      await chart.render();
    },
  );

export default mount;
