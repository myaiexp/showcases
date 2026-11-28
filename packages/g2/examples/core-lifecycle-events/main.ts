// A chart whose lifecycle events are logged as they fire: before and after render, paint, data change and size change
import { Chart, ChartEvent } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createLog } from '../../shared/core-log.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const log = createLog(stage, 10);
      const rows = (n: number) =>
        ['Sports', 'Strategy', 'Action', 'Shooter', 'Other'].map((genre, i) => ({ genre, sold: 100 + ((i * 53 + n * 71) % 260) }));
      chart.options({ type: 'interval', data: rows(0), encode: { x: 'genre', y: 'sold', color: 'genre' }, legend: false });
      const t0 = performance.now();
      const events = [
        ChartEvent.BEFORE_RENDER, ChartEvent.BEFORE_PAINT, ChartEvent.AFTER_PAINT, ChartEvent.AFTER_RENDER,
        ChartEvent.BEFORE_CHANGE_DATA, ChartEvent.AFTER_CHANGE_DATA, ChartEvent.BEFORE_CHANGE_SIZE, ChartEvent.AFTER_CHANGE_SIZE,
      ];
      for (const name of events) chart.on(name, () => log.add(`${Math.round(performance.now() - t0)} ms  ${name}`));
      let n = 0;
      if (stage.bar) {
        button(stage.bar, 'render()', () => void chart.render());
        button(stage.bar, 'changeData()', () => chart.changeData(rows(++n)));
        button(stage.bar, 'changeSize(500, 300)', () => chart.changeSize(500, 300));
        button(stage.bar, 'forceFit()', () => chart.forceFit());
      }
      await chart.render();
      if (stage.preview) stage.every(1800, () => chart.changeData(rows(++n)));
    },
  );

export default mount;
