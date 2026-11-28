// Full text for truncated labels: poptip shows a tip over any text that is cut short
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const rows = await csv('world-history.csv'); // civilization, start, end, region
    const data = rows
      .map((d) => ({ name: d.civilization as string, years: d.end - d.start, region: d.region as string }))
      .sort((a, b) => b.years - a.years)
      .slice(0, stage.preview ? 8 : 16);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'view',
      data,
      coordinate: { transform: [{ type: 'transpose' }] },
      children: [
        {
          type: 'interval',
          encode: { x: 'name', y: 'years', color: 'region' },
          axis: { x: false, y: { title: 'years it lasted' } },
          legend: false,
        },
        {
          // Each name is squeezed into 110px on one line, so long ones end in an ellipsis…
          type: 'text',
          encode: { x: 'name', y: 0, text: 'name' },
          style: {
            fill: '#fff',
            fontSize: stage.preview ? 9 : 11,
            dx: 4,
            textBaseline: 'middle',
            wordWrap: true,
            wordWrapWidth: 110,
            maxLines: 1,
            textOverflow: 'ellipsis',
          },
          tooltip: false,
        },
      ],
      // …and poptip shows the whole text when the pointer is over a cut-short label.
      interaction: { tooltip: false, poptip: { offsetX: 12, offsetY: 12, tipBackgroundColor: '#f4bb51', tipColor: '#111' } },
    });
    await chart.render();

    if (stage.preview) {
      const pointer = ghost(stage);
      pointer.move(0.15, 0.08);
      const walk = (): Promise<void> => pointer.glide([[0.15, 0.92], [0.15, 0.08]], 6000);
      void walk();
      stage.every(6100, walk);
    }
  });

export default mount;
