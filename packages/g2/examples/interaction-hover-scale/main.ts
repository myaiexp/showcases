// Slices that grow under the pointer: elementHoverScale on a donut chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { ghost } from '../../shared/ghost.ts';
import { mountChart } from '../../shared/stage.ts';

const data = [
  { browser: 'Chrome', share: 64.7 },
  { browser: 'Safari', share: 18.6 },
  { browser: 'Edge', share: 5.2 },
  { browser: 'Firefox', share: 2.9 },
  { browser: 'Samsung', share: 2.6 },
  { browser: 'Opera', share: 2.2 },
  { browser: 'Other', share: 3.8 },
];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (scale: number) => {
      chart.options({
        type: 'interval',
        data,
        // A theta coordinate stacks the bars into one ring: each bar becomes a slice.
        coordinate: { type: 'theta', innerRadius: 0.55 },
        transform: [{ type: 'stackY' }],
        encode: { y: 'share', color: 'browser' },
        style: { stroke: '#18181b', lineWidth: 2 },
        legend: stage.preview ? false : { color: { position: 'right' } },
        interaction: { elementHoverScale: { scale, shadow: true, shadowColor: 'rgba(0,0,0,0.8)', shadowBlur: 16 } },
      });
      return chart.render();
    };
    await draw(1.08);

    if (stage.bar) slider(stage.bar, 'scale', [1, 1.3, 0.01], 1.08, (v) => draw(v));
    if (stage.preview) {
      // A ghost pointer circles the ring, so each slice scales up as it passes.
      const pointer = ghost(stage);
      const ring = Array.from({ length: 25 }, (_, i): [number, number] => {
        const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
        return [0.5 + 0.27 * Math.cos(a) * (200 / 260), 0.5 + 0.38 * Math.sin(a)];
      });
      pointer.move(ring[0]![0], ring[0]![1]);
      stage.every(6200, () => pointer.glide(ring, 6000));
      void pointer.glide(ring, 6000);
    }
  });

export default mount;
