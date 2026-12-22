// Legend Marker and Line: override the shape and the stroke of legend items
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Shape = 'circle' | 'square' | 'diamond' | 'cross' | 'plus' | 'triangle';
const SHAPES: Shape[] = ['diamond', 'square', 'circle', 'cross', 'plus', 'triangle'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let shape: Shape = 'diamond';
  let length = 40;
  const build = (): AgChartOptions => ({
    data: [
      { month: 'Jan', tea: 24, coffee: 41, cocoa: 12 },
      { month: 'Feb', tea: 28, coffee: 38, cocoa: 18 },
      { month: 'Mar', tea: 21, coffee: 47, cocoa: 15 },
      { month: 'Apr', tea: 32, coffee: 52, cocoa: 9 },
    ],
    series: [
      { type: 'line', xKey: 'month', yKey: 'tea', yName: 'Tea' },
      { type: 'line', xKey: 'month', yKey: 'coffee', yName: 'Coffee' },
      { type: 'line', xKey: 'month', yKey: 'cocoa', yName: 'Cocoa' },
    ],
    legend: {
      item: {
        marker: { size: 20, strokeWidth: 3, shape },
        line: { strokeWidth: 4, length },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`marker: { size: 20, strokeWidth: 3, shape: '${shape}' }, line: { strokeWidth: 4, length: ${length} }`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.select<Shape>('Marker shape', {
    options: SHAPES.map((value) => ({ value, label: value })),
    value: shape,
    onChange: (s) => ((shape = s), apply()),
  });
  stage.slider('Line length', { min: 20, max: 100, step: 5, value: length, onInput: (v) => ((length = v), apply()) });
  if (stage.preview) stage.every(1300, (i) => {
    shape = SHAPES[(i + 1) % 6]!;
    length = [40, 80, 30][i % 3]!;
    apply();
  });
  return stage.dispose;
}
