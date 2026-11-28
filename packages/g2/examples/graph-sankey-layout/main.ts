// Sankey layout options
import { Chart } from '@antv/g2';
import { slider } from '../../shared/controls.ts';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const links = await csv('energy.csv');
      const draw = (nodePadding: number, nodeWidth: number) => {
        chart.options({
          type: 'sankey',
          data: { value: { links } },
          layout: { nodeAlign: 'justify', nodePadding, nodeWidth },
          style: { labelFontSize: 11, labelFill: stage.preview ? 'transparent' : '#e8e8e8', linkFillOpacity: 0.4 },
        });
        return chart.render();
      };
      let pad = 0.03;
      let width = 0.02;
      if (stage.bar) {
        slider(stage.bar, 'nodePadding', [0.005, 0.1, 0.005], pad, (v) => void draw((pad = v), width));
        slider(stage.bar, 'nodeWidth', [0.005, 0.08, 0.005], width, (v) => void draw(pad, (width = v)));
      }
      await draw(pad, width);
    },
  );

export default mount;
