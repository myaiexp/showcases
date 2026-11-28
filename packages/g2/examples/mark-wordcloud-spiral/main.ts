// Word cloud placement options
import { Chart } from '@antv/g2';
import { select } from '../../shared/controls.ts';
import { seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const words = 'grammar graphics mark encode scale axis legend tooltip coordinate polar theta transform stack dodge group bin interaction animation theme layout sankey chord tree pack treemap radar parallel density kde boxplot violin heatmap gauge liquid funnel cell link text image vector range'.split(' ');
      const rng = seeded(12);
      const data = words.map((text) => ({ text, value: Math.round(10 + 90 * rng() * rng()) }));
      const spirals = ['archimedean', 'rectangular'] as const;
      const draw = (spiral: (typeof spirals)[number]) => {
        chart.options({ type: 'wordCloud', data, layout: { spiral, fontSize: stage.preview ? [10, 36] : [12, 64] }, encode: { color: 'text' }, legend: false });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'spiral', spirals, 'archimedean', (v) => void draw(v));
      await draw('archimedean');
    },
  );

export default mount;
