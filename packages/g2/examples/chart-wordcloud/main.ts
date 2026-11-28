// Word cloud
import { Chart } from '@antv/g2';
import { seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const words = 'scale mark encode transform coordinate interaction animation theme legend axis tooltip label layout data interval line area point cell link polygon sankey chord treemap pack heatmap density gauge boxplot violin radar polar theta radial helix parallel stack dodge group bin jitter normalize sort filter join fold kde band linear log time ordinal sequential threshold palette'.split(' ');
      const rng = seeded(5);
      chart.options({
        type: 'wordCloud',
        data: words.map((text, i) => ({ text, value: Math.round(10 + 90 * Math.pow(rng(), 2) + (i < 8 ? 40 : 0)) })),
        layout: { spiral: 'rectangular', fontSize: stage.preview ? [10, 40] : [14, 70] },
        encode: { color: 'text' },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
