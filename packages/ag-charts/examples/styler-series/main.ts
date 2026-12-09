// Series Styler: a styler in theme overrides is called once per series
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Series whose key includes "benchmark" are grey; the legend follows.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      theme: {
        baseTheme: 'ag-default-dark',
        overrides: {
          bar: {
            series: {
              styler: (params) => ({ fill: params.yKey.includes('benchmark') ? 'lightgray' : '#5090DC' }),
            },
          },
          line: {
            series: {
              styler: (params) => ({ stroke: params.yKey.includes('benchmark') ? 'lightgray' : '#5090DC' }),
            },
          },
        },
      },
      data: [
        { year: '2021', fund: 6.2, benchmark: 5.1, fundLine: 4.4, benchmarkLine: 3.9 },
        { year: '2022', fund: -3.4, benchmark: -4.8, fundLine: 5.1, benchmarkLine: 4.2 },
        { year: '2023', fund: 9.8, benchmark: 7.5, fundLine: 5.9, benchmarkLine: 4.9 },
        { year: '2024', fund: 11.3, benchmark: 10.1, fundLine: 6.2, benchmarkLine: 5.6 },
      ],
      series: [
        { type: 'bar', xKey: 'year', yKey: 'fund', yName: 'Fund' },
        { type: 'bar', xKey: 'year', yKey: 'benchmark', yName: 'Benchmark' },
        { type: 'line', xKey: 'year', yKey: 'fundLine', yName: 'Fund trend', marker: { enabled: false } },
        { type: 'line', xKey: 'year', yKey: 'benchmarkLine', yName: 'Benchmark trend', lineDash: [5, 4], marker: { enabled: false } },
      ],
    }),
  );
  return stage.dispose;
}
