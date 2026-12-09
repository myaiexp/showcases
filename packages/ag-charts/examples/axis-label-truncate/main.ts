// Axis Label Truncation: truncate shortens labels with an ellipsis
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a truncated label to read it in full.' });
  const build = (truncate: boolean): AgChartOptions => ({
    data: [
      { channel: 'Newsletter subscribers', clicks: 320 },
      { channel: 'Organic search traffic', clicks: 540 },
      { channel: 'Paid social campaigns', clicks: 270 },
      { channel: 'Partner referral programme', clicks: 190 },
    ],
    series: [{ type: 'bar', xKey: 'channel', yKey: 'clicks', yName: 'Clicks' }],
    axes: {
      x: { type: 'category', label: { maxWidth: 80, wrapping: 'never', truncate, autoRotate: false } },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (truncate: boolean) => {
    if (!stage.preview) stage.say(`label.truncate: ${truncate}`);
    void chart.update({ ...stage.options, ...build(truncate) });
  };
  set(true);
  stage.toggle('truncate', { checked: true, onChange: set });
  if (stage.preview) stage.every(1600, (i) => set(i % 2 === 1));
  return stage.dispose;
}
