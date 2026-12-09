// Inferred Axis Types: the x axis follows the type of the data
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'No axes option anywhere: strings, dates and numbers each get their own x axis.' });
  const [a, b, c] = stage.split(3);

  stage.own(
    AgCharts.create({
      ...stage.options,
      container: a!,
      title: { text: 'Strings: category' },
      data: [
        { city: 'Oslo', rain: 74 },
        { city: 'Lima', rain: 9 },
        { city: 'Kyoto', rain: 140 },
        { city: 'Cairo', rain: 2 },
      ],
      series: [{ type: 'line', xKey: 'city', yKey: 'rain' }],
    }),
  );
  stage.own(
    AgCharts.create({
      ...stage.options,
      container: b!,
      title: { text: 'Dates: time' },
      data: [
        { day: new Date(2026, 0, 1), rain: 74 },
        { day: new Date(2026, 0, 3), rain: 20 },
        { day: new Date(2026, 0, 9), rain: 140 },
        { day: new Date(2026, 0, 20), rain: 52 },
      ],
      series: [{ type: 'line', xKey: 'day', yKey: 'rain' }],
    }),
  );
  stage.own(
    AgCharts.create({
      ...stage.options,
      container: c!,
      title: { text: 'Numbers: number' },
      data: [
        { altitude: 0, rain: 74 },
        { altitude: 400, rain: 20 },
        { altitude: 1500, rain: 140 },
        { altitude: 2000, rain: 52 },
      ],
      series: [{ type: 'line', xKey: 'altitude', yKey: 'rain' }],
    }),
  );
  return stage.dispose;
}
