// Label transforms that untangle crowded labels: overlapDodgeY, overlapHide and contrastReverse
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const transforms = ['overlapDodgeY', 'overlapHide', 'none'] as const;
type Transform = (typeof transforms)[number];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('stocks.csv'); // symbol, date, price

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (t: Transform) => {
      chart.options({
        type: 'line',
        data,
        insetLeft: 30,
        insetRight: 30,
        // stocks.csv writes dates as text (Jan 1 2000), which autoType leaves as strings.
        encode: { x: (d: any) => new Date(d.date).getFullYear(), y: 'price', color: 'symbol' },
        transform: [{ type: 'groupX', y: 'mean' }],
        axis: { x: { title: false }, y: { title: 'mean price ($)' } },
        legend: stage.preview ? false : { color: { position: 'top' } },
        title: { title: `labels: ${t}`, size: stage.preview ? 11 : 14 },
        // Every point is labelled; the transform decides what happens where labels collide.
        labels: [
          {
            text: (d: any) => Math.round(d.price),
            fontSize: stage.preview ? 8 : 10,
            transform: t === 'none' ? [] : [{ type: t }],
          },
        ],
      });
      return chart.render();
    };
    await draw('overlapDodgeY');

    if (stage.bar) select(stage.bar, 'label transform', transforms, 'overlapDodgeY', (v) => draw(v));
    if (stage.preview) stage.every(2000, (i) => draw(transforms[i % transforms.length]!));
  });

export default mount;
