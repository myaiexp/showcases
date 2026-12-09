// Custom Locale Text: localeText overrides on top of the English strings
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { AG_CHARTS_LOCALE_EN_US } from 'ag-charts-community';

const data = [
  { fruit: 'Apples', kilos: 120 },
  { fruit: 'Pears', kilos: 85 },
  { fruit: 'Plums', kilos: 64 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hide the series from the legend to see the custom overlay text.' });
  const options = (rows: typeof data) => ({
    data: rows,
    series: [{ type: 'bar' as const, xKey: 'fruit', yKey: 'kilos', yName: 'Harvest (kg)' }],
    locale: {
      // Everything not listed here keeps its English text.
      localeText: {
        ...AG_CHARTS_LOCALE_EN_US,
        overlayNoData: 'Nothing harvested yet',
        overlayNoVisibleSeries: 'Every series is hidden: click the legend to bring one back',
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(data) }));
  if (stage.preview) {
    // The chart alternates between data and an empty dataset to show the custom message.
    stage.every(2200, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 0 ? [] : data) }));
  }
  return stage.dispose;
}
