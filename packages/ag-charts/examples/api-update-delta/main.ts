// Partial Updates with updateDelta: updateDelta() changes only what you pass
import { AgCharts, type AgChartInstance } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { fruit: 'Apples', kilos: 120 },
  { fruit: 'Pears', kilos: 85 },
  { fruit: 'Plums', kilos: 64 },
  { fruit: 'Cherries', kilos: 42 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const chart: AgChartInstance = stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Orchard harvest' },
      subtitle: { text: 'delta updates' },
      data,
      series: [{ type: 'bar', xKey: 'fruit', yKey: 'kilos', yName: 'Kilos' }],
    }),
  );
  const apply = (title: string, fill: string) => {
    // Only the changed properties are sent.
    void chart.updateDelta({ title: { text: title }, background: { fill } }).then(() => {
      const current = chart.getOptions();
      stage.log(`getOptions().title.text = "${current.title?.text ?? ''}"`);
    });
  };
  let n = 0;
  const FILLS = ['#16213a', '#2a1a2e', '#17302a', '#33260f'];
  stage.button('Next delta', { onClick: () => apply(`Update ${++n}`, FILLS[n % 4]!) });
  if (stage.preview) stage.every(1500, (i) => apply(`Update ${i + 1}`, FILLS[(i + 1) % 4]!));
  return stage.dispose;
}
