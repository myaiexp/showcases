// Property Formatters: a formatter per data property, told apart by source
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bubble: x, y, size and label are each formatted by their own function.' });
  const events = [
    { year: 2011.2, magnitude: 9.1, deaths: 19759, place: 'Tohoku' },
    { year: 2015.3, magnitude: 7.8, deaths: 8964, place: 'Gorkha' },
    { year: 2010.0, magnitude: 7.0, deaths: 100000, place: 'Haiti' },
    { year: 2023.1, magnitude: 7.8, deaths: 59259, place: 'Kahramanmaras' },
    { year: 2019.5, magnitude: 7.1, deaths: 0, place: 'Ridgecrest' },
  ];

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: events,
      series: [
        {
          type: 'bubble',
          xKey: 'year',
          yKey: 'magnitude',
          sizeKey: 'deaths',
          labelKey: 'place',
          xName: 'Year',
          yName: 'Magnitude',
          sizeName: 'Deaths',
          minSize: 6,
          maxSize: 40,
          label: { enabled: true, placement: 'top' },
        },
      ],
      axes: { x: { type: 'number', nice: false, min: 2009, max: 2024 }, y: { type: 'number', min: 6, max: 10 } },
      legend: { enabled: false },
      // Each key formats the data behind its _Key option, wherever that data appears.
      formatter: {
        // Whole years on the axis, one decimal in the tooltip.
        x: (params) => (params.source === 'axis-label' ? String(Math.round(Number(params.value))) : Number(params.value).toFixed(1)),
        y: (params) => `${Number(params.value).toFixed(1)} Mw`,
        size: (params) => Number(params.value).toLocaleString('en-US'),
        label: (params) => (params.source === 'series-label' ? String(params.value).slice(0, 4) : undefined),
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move([0.05, 0.5, 0.82, 0.3, 0.95][i % 5]!, [0.25, 0.4, 0.7, 0.3, 0.55][i % 5]!));
  }
  return stage.dispose;
}
