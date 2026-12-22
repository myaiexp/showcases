// Marker Shapes: shape, size, fill and stroke on line and scatter series
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

type Shape = 'circle' | 'square' | 'diamond' | 'cross' | 'plus' | 'triangle' | 'heart' | 'star' | 'pin';
const SHAPES: Shape[] = ['square', 'circle', 'diamond', 'triangle', 'plus', 'cross', 'heart', 'star', 'pin'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The legend markers follow the shape and colour, but keep their own size.' });
  let shape: Shape = 'square';
  let size = 20;
  const build = (): AgChartOptions => ({
    data: [
      { year: 2020, sales: 12, returns: 6 },
      { year: 2021, sales: 18, returns: 4 },
      { year: 2022, sales: 15, returns: 7 },
      { year: 2023, sales: 24, returns: 5 },
      { year: 2024, sales: 29, returns: 8 },
    ],
    series: [
      // Line series keep their marker options inside `marker`.
      { type: 'line', xKey: 'year', yKey: 'sales', yName: 'Sales', marker: { shape, size, fill: 'red', stroke: 'maroon' } },
      // Scatter series have no line, so the same options sit on the series itself.
      { type: 'scatter', xKey: 'year', yKey: 'returns', yName: 'Returns', shape, size, fill: '#6dd5ed', stroke: '#1b6a85' },
    ],
    axes: { x: { type: 'number', nice: false, label: { format: 'd' } } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`shape: '${shape}', size: ${size}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.select<Shape>('shape', { options: SHAPES.map((value) => ({ value, label: value })), value: shape, onChange: (s) => ((shape = s), apply()) });
  stage.slider('size', { min: 6, max: 40, step: 2, value: size, onInput: (v) => ((size = v), apply()) });
  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(1300, (i) => {
      shape = SHAPES[(i + 1) % SHAPES.length]!;
      size = [20, 12, 30][i % 3]!;
      apply();
    });
    stage.every(900, (i) => pointer.move(((i % 5) + 0.1) / 4.4, 0.5));
  }
  return stage.dispose;
}
