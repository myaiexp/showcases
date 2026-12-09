// Bar and Line Combination: bars and a line on a secondary axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { year: '2019', men: 42, women: 38, avg: 22 },
  { year: '2020', men: 45, women: 41, avg: 24 },
  { year: '2021', men: 49, women: 47, avg: 27 },
  { year: '2022', men: 53, women: 52, avg: 31 },
  { year: '2023', men: 56, women: 58, avg: 35 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Series draw in array order: the line is last, so it sits on top.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        { type: 'bar', xKey: 'year', yKey: 'men', yName: 'Men' },
        { type: 'bar', xKey: 'year', yKey: 'women', yName: 'Women' },
        { type: 'line', xKey: 'year', yKey: 'avg', yName: 'Average age', yKeyAxis: 'age' },
      ],
      axes: {
        x: { type: 'category', position: 'bottom' },
        y: { type: 'number', position: 'left', title: { text: 'Portions' } },
        age: { type: 'number', position: 'right', title: { text: 'Age' } },
      },
    }),
  );
  return stage.dispose;
}
