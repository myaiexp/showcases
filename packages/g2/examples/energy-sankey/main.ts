// Energy flows as a Sankey diagram: nodes laid out by flow, links sized by value
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const aligns = ['justify', 'left', 'right', 'center'] as const;

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const links = await csv('energy.csv'); // source, target, value: UK energy in 2050 (TWh)

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, padding: 10, theme: 'classicDark' }));
    const draw = (nodeAlign: (typeof aligns)[number]) => {
      chart.options({
        type: 'sankey',
        data: { value: { links } },
        layout: { nodeAlign, nodePadding: 0.03 },
        style: {
          labelSpacing: 3,
          labelFontWeight: 'bold',
          labelFontSize: stage.preview ? 7 : 11,
          labelFill: '#e8e8e8',
          nodeStrokeWidth: 1.2,
          linkFillOpacity: 0.4,
        },
      });
      return chart.render();
    };

    if (stage.bar) select(stage.bar, 'nodeAlign', aligns, 'justify', (v) => draw(v));
    await draw('justify');
  });

export default mount;
