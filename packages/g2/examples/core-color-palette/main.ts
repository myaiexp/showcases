// The same bars in different built-in palettes
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = await csv('alphabet.csv');
      const names = ['tableau10', 'category10', 'set1', 'set2', 'dark2', 'paired', 'pastel1', 'accent', 'spectral', 'rainbow', 'blues', 'viridis'] as const;
      const draw = (palette: (typeof names)[number]) => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'letter' },
          axis: { y: { labelFormatter: '.0%' } },
          scale: { color: { palette } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'palette', names, 'tableau10', (v) => void draw(v));
      await draw('tableau10');
      if (stage.preview) stage.every(1400, (i) => draw(names[(i * 3) % names.length]!));
    },
  );

export default mount;
