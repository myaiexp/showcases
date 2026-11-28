// Brush to zoom, with a history to step back: brushFilter plus re-emitted brush:filter events
import { Chart, ChartEvent } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { button } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await json<{ gender: string; height: number; weight: number }[]>('body.json');

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark', clip: true }));
    chart.options({
      type: 'point',
      data,
      encode: { x: 'weight', y: 'height', color: 'gender', shape: 'point' },
      axis: { x: { title: 'weight (kg)' }, y: { title: 'height (cm)' } },
      legend: stage.preview ? false : { color: { position: 'top' } },
      interaction: { brushFilter: true },
    });

    // Every brush pushes its selection; the first entry is the full domain after the first render.
    const history: unknown[] = [];
    chart.on('brush:filter', (e: any) => {
      if (e.target) history.push(e.data.selection);
    });
    chart.on(ChartEvent.AFTER_RENDER, () => {
      if (history.length > 0) return;
      const { x1, y1 } = chart.getScale() as any;
      history.push([x1.options.domain, y1.options.domain]);
    });
    await chart.render();

    const back = () => {
      if (history.length < 2) return;
      history.pop();
      chart.emit('brush:filter', { data: { selection: history[history.length - 1] } });
    };
    if (stage.bar) button(stage.bar, 'Back', back);
    if (stage.preview) {
      // Zoom twice, then step back out to the full view.
      const zooms = [[[55, 85], [160, 185]], [[62, 75], [168, 180]], null, null];
      stage.every(1500, (i) => {
        const z = zooms[i % zooms.length];
        if (z) {
          history.push(z);
          chart.emit('brush:filter', { data: { selection: z } });
        } else back();
      });
    }
  });

export default mount;
