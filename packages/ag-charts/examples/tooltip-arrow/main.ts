// Tooltip Arrow: showArrow removes or forces the tooltip arrow
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', signups: 120 },
  { month: 'Feb', signups: 180 },
  { month: 'Mar', signups: 150 },
  { month: 'Apr', signups: 240 },
  { month: 'May', signups: 210 },
  { month: 'Jun', signups: 290 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar, then toggle the arrow.' });
  const options = (showArrow: boolean) => ({
    data,
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'month', yKey: 'signups', yName: 'Signups' }],
    tooltip: { showArrow },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));
  stage.toggle('Show arrow', { checked: true, onChange: (on) => void chart.update({ ...stage.options, ...options(on) }) });
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1400, (i) => {
      const on = Math.floor(i / 3) % 2 === 0;
      if (i % 3 === 0) {
        stage.say(`showArrow: ${on}`);
        void chart.update({ ...stage.options, ...options(on) });
      }
      g.move(((i % 6) + 0.5) / 6, 0.6);
    });
  }
  return stage.dispose;
}
