// Item Styler: Bars and Highlight: itemStyler reads datum and highlightState
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'July is red; hover it and it turns lime.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { month: 'May', imported: 42, domestic: 61 },
        { month: 'Jun', imported: 51, domestic: 58 },
        { month: 'Jul', imported: 88, domestic: 54 },
        { month: 'Aug', imported: 47, domestic: 60 },
        { month: 'Sep', imported: 39, domestic: 66 },
      ],
      series: [
        {
          type: 'bar',
          xKey: 'month',
          yKey: 'imported',
          yName: 'Imported',
          // Called once per bar. `fill` is the colour the bar would have without the styler.
          itemStyler: ({ datum, fill, highlightState }) => ({
            fill: datum.month === 'Jul' ? (highlightState === 'highlighted-item' ? 'lime' : '#f44') : fill,
          }),
          label: {
            enabled: true,
            itemStyler: ({ datum }) => ({ color: datum.month === 'Jul' ? undefined : 'transparent' }),
          },
        },
        { type: 'bar', xKey: 'month', yKey: 'domestic', yName: 'Domestic' },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(1000, (i) => pointer.move(i % 2 === 0 ? 0.5 : 0.2, 0.7));
  }
  return stage.dispose;
}
