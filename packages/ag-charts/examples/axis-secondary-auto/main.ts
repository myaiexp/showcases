// Automatic Secondary Axis: a new yKeyAxis name creates the axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'There is no axes option: the right axis is created from yKeyAxis.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { year: '2020', male: 120, female: 140, exportedTonnes: 3.1 },
        { year: '2021', male: 128, female: 150, exportedTonnes: 3.4 },
        { year: '2022', male: 133, female: 161, exportedTonnes: 4.2 },
        { year: '2023', male: 141, female: 170, exportedTonnes: 4.0 },
        { year: '2024', male: 150, female: 178, exportedTonnes: 5.1 },
      ],
      series: [
        // These two series use the default 'y' axis.
        { type: 'bar', xKey: 'year', yKey: 'male', yName: 'Male cattle' },
        { type: 'bar', xKey: 'year', yKey: 'female', yName: 'Female cattle' },
        // This series names an axis that does not exist yet, so one is created on the right.
        { type: 'line', xKey: 'year', yKey: 'exportedTonnes', yName: 'Exports (tonnes)', yKeyAxis: 'ySecondary' },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 5) + 0.5) / 5, 0.5));
  }
  return stage.dispose;
}
