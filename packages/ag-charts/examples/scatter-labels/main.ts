// Scatter Labels: label.enabled with a labelKey, placed without overlap
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const CITIES = ['Oslo', 'Rome', 'Lima', 'Cairo', 'Seoul', 'Quito', 'Dhaka', 'Perth', 'Turin', 'Hanoi', 'Accra', 'Lyon'];
const rand = seeded(8);
const data = CITIES.map((city) => ({ city, density: Math.round(500 + rand() * 9000), income: Math.round(18 + rand() * 60) }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (size: number) => ({
    title: { text: `marker size ${size}` },
    data,
    legend: { enabled: false },
    series: [
      {
        type: 'scatter' as const,
        xKey: 'density',
        xName: 'People per km²',
        yKey: 'income',
        yName: 'Income (k)',
        labelKey: 'city',
        size,
        label: { enabled: true },
      },
    ],
    axes: {
      x: { type: 'number' as const, position: 'bottom' as const },
      y: { type: 'number' as const, position: 'left' as const },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(8) }));
  const apply = (v: number) => void chart.update({ ...stage.options, ...options(v) });
  stage.slider('Marker size', { min: 4, max: 40, step: 1, value: 8, onInput: apply });
  if (stage.preview) stage.every(250, (i) => apply(Math.round(6 + 12 * (1 + Math.sin(i / 8)))));
  return stage.dispose;
}
