// The five built-in themes on one chart: light, dark, classic, classicDark and academy
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const themes = ['classicDark', 'dark', 'light', 'classic', 'academy'] as const;
type Theme = (typeof themes)[number];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('stateages.csv')).filter((d) => ['CA', 'TX', 'FL', 'NY', 'PA', 'IL'].includes(d.state));

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true }));
    const draw = (type: Theme) => {
      chart.options({
        type: 'interval',
        // The light themes paint their own white view background over the page.
        theme: { type, view: { viewFill: type.includes('ark') ? 'transparent' : '#fff' } },
        data,
        encode: { x: 'state', y: 'population', color: 'age' },
        transform: [{ type: 'stackY' }],
        axis: { y: { labelFormatter: '~s', title: false }, x: { title: false } },
        legend: stage.preview ? false : { color: { position: 'right' } },
        title: { title: `theme: ${type}`, size: stage.preview ? 12 : 15 },
      });
      return chart.render();
    };
    await draw('classicDark');

    if (stage.bar) select(stage.bar, 'theme', themes, 'classicDark', (v) => draw(v));
    if (stage.preview) stage.every(1800, (i) => draw(themes[i % themes.length]!));
  });

export default mount;
