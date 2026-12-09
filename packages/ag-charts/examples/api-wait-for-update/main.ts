// Waiting for an Update to Render: await update() before sending the next one
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const frame = (t: number) => Array.from({ length: 24 }, (_, i) => ({ x: i, signal: Math.round(50 + 40 * Math.sin((i + t) / 3.5)) }));
  const options = (t: number) => ({
    title: { text: 'Each update waits for the last render' },
    data: frame(t),
    legend: { enabled: false },
    series: [{ type: 'line' as const, xKey: 'x', yKey: 'signal', yName: 'Signal' }],
    axes: {
      x: { type: 'number' as const, position: 'bottom' as const },
      y: { type: 'number' as const, position: 'left' as const, min: 0, max: 100 },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(0) }));
  void stage.play?.(async () => {
    await chart.waitForUpdate();
    stage.log('first render complete');
    for (let t = 1; ; t++) {
      const started = performance.now();
      await chart.update({ ...stage.options, ...options(t) });
      if (t % 20 === 0) stage.log(`update ${t} rendered in ${Math.round(performance.now() - started)} ms`);
      await stage.wait(60);
    }
  });
  return stage.dispose;
}
