// Scatter with Two Groups: marker shape, fill and stroke per scatter series
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded, normal } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const rand = seeded(21);
const group = (h: number, w: number, n: number) =>
  Array.from({ length: n }, () => ({ height: Math.round(h + normal(rand, 0, 6)), weight: Math.round(w + normal(rand, 0, 7)) }));
const males = group(178, 78, 40);
const females = group(165, 62, 40);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a marker.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      series: [
        { type: 'scatter', data: males, title: 'Male', xKey: 'height', xName: 'Height', yKey: 'weight', yName: 'Weight', shape: 'square', fill: '#5aa9ffb5', stroke: '#9ad1ff' },
        { type: 'scatter', data: females, title: 'Female', xKey: 'height', xName: 'Height', yKey: 'weight', yName: 'Weight', shape: 'circle', fill: '#e36f6ab5', stroke: '#9f4e4a' },
      ],
      axes: {
        x: { type: 'number', position: 'bottom', title: { text: 'Height (cm)' } },
        y: { type: 'number', position: 'left', title: { text: 'Weight (kg)' } },
      },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(0.3 + ((i * 0.17) % 0.5), 0.3 + ((i * 0.23) % 0.5)));
  }
  return stage.dispose;
}
