// Scroll through bars that do not fit: a scrollbar shows a window of the x domain at a time
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    // stateages.csv has one row per state and age group: add them up into one bar per state.
    const totals = new Map<string, number>();
    for (const d of await csv('stateages.csv')) totals.set(d.state, (totals.get(d.state) ?? 0) + d.population);
    const data = [...totals].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (ratio: number) => {
      chart.options({
        type: 'interval',
        data,
        encode: { x: 'name', y: 'value', color: 'value' },
        scale: { color: { type: 'sequential', palette: 'blues' } },
        axis: { y: { labelFormatter: '~s', title: false }, x: { title: false } },
        legend: false,
        // ratio is the share of the x domain in view; the scrollbar moves that window.
        scrollbar: { x: { ratio } },
      });
      return chart.render();
    };
    await draw(0.3);

    if (stage.bar) slider(stage.bar, 'ratio', [0.1, 1, 0.05], 0.3, (v) => draw(v));
    if (stage.preview) {
      const names = data.map((d) => d.name);
      const span = Math.ceil(names.length * 0.3);
      stage.every(900, (i) => {
        const first = i % Math.max(1, names.length - span + 1);
        chart.emit('scrollbarX:filter', { data: { selection: [names.slice(first, first + span), undefined] } });
      });
    }
  });

export default mount;
