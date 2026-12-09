// Basic Combination Chart: a bar series and a line series on two y axes
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', iceCreamSales: 162000, avgTemp: 2.3 },
  { month: 'Mar', iceCreamSales: 302000, avgTemp: 6.3 },
  { month: 'May', iceCreamSales: 800000, avgTemp: 16.2 },
  { month: 'Jul', iceCreamSales: 1254000, avgTemp: 22.8 },
  { month: 'Sep', iceCreamSales: 950000, avgTemp: 14.5 },
  { month: 'Nov', iceCreamSales: 200000, avgTemp: 8.9 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a month to see both series.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        { type: 'bar', xKey: 'month', yKey: 'iceCreamSales', yName: 'Ice cream sales' },
        // yKeyAxis binds the line to the axis called 'temperature' below.
        { type: 'line', xKey: 'month', yKey: 'avgTemp', yName: 'Average temperature', yKeyAxis: 'temperature' },
      ],
      axes: {
        y: { type: 'number', position: 'left', title: { text: 'Sales' } },
        temperature: { type: 'number', position: 'right', title: { text: 'Temperature (°C)' } },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 6) + 0.5) / 6, 0.5));
  }
  return stage.dispose;
}
