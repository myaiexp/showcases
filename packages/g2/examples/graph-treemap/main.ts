// Treemap of the flare hierarchy
import { Chart } from '@antv/g2';
import { select } from '../../shared/controls.ts';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = await json('flare.json');
      const tiles = ['treemapSquarify', 'treemapBinary', 'treemapSlice', 'treemapDice', 'treemapSliceDice'] as const;
      const draw = (tile: (typeof tiles)[number]) => {
        chart.options({
          type: 'treemap',
          data: { value: data },
          layout: { tile, paddingInner: 2 },
          encode: { value: 'value' },
          style: { labelText: (d: any) => d.data.name, labelFill: '#fff', labelFontSize: stage.preview ? 7 : 10, labelPosition: 'top-left', labelDx: 3, labelDy: 3, fillOpacity: 0.85 },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'tile', tiles, 'treemapSquarify', (v) => void draw(v));
      await draw('treemapSquarify');
    },
  );

export default mount;
