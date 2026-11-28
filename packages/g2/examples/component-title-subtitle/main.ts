// Chart title and subtitle with alignment: the title component and its title/subtitle keys
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const aligns = ['left', 'center', 'right'] as const;
type Align = (typeof aligns)[number];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('disasters.csv')).filter((d) => d.Entity === 'All natural disasters');

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (align: Align) => {
      chart.options({
        type: 'interval',
        data,
        encode: { x: 'Year', y: 'Deaths', color: 'Deaths' },
        scale: { color: { type: 'sequential', palette: 'oranges' } },
        axis: { x: { title: false, labelFormatter: 'd', tickFilter: (_: unknown, i: number) => i % 20 === 0 }, y: { title: false, labelFormatter: '~s' } },
        legend: false,
        title: {
          align,
          title: 'Deaths from natural disasters',
          subtitle: 'All disaster types, worldwide, 1900–2017',
          // title… keys style the main line and subtitle… keys the second one.
          titleFontSize: stage.preview ? 13 : 20,
          titleFill: '#fafafa',
          titleFontWeight: 'bold',
          subtitleFontSize: stage.preview ? 9 : 12,
          subtitleFill: '#f4bb51',
          spacing: 4,
        },
      });
      return chart.render();
    };
    await draw('left');

    if (stage.bar) select(stage.bar, 'align', aligns, 'left', (v) => draw(v));
    if (stage.preview) stage.every(1500, (i) => draw(aligns[i % aligns.length]!));
  });

export default mount;
