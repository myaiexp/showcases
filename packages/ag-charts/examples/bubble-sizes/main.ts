// Bubble Size Options: sizeKey, minSize, maxSize, sizeMode and sizeDomain
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const COMPANIES = ['Acme', 'Borealis', 'Cobalt', 'Dynamo', 'Ember', 'Fjord', 'Glint', 'Helix'];
const rand = seeded(2);
const data = COMPANIES.map((name) => ({
  name,
  employees: Math.round(20 + rand() * 280),
  margin: Math.round(4 + rand() * 24),
  revenue: Math.round(10 + rand() * 230),
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let maxSize = 60;
  let sizeMode: 'diameter' | 'area' = 'diameter';
  const options = () => ({
    title: { text: `sizeMode: ${sizeMode}, maxSize: ${maxSize}` },
    data,
    legend: { enabled: false },
    series: [
      {
        type: 'bubble' as const,
        xKey: 'employees',
        xName: 'Employees',
        yKey: 'margin',
        yName: 'Margin %',
        sizeKey: 'revenue',
        sizeName: 'Revenue',
        sizeMode,
        minSize: 4,
        maxSize,
        sizeDomain: [0, 250] as [number, number],
        fillOpacity: 0.7,
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, ...options() });
  stage.slider('maxSize', { min: 10, max: 90, step: 2, value: maxSize, onInput: (v) => ((maxSize = v), redraw()) });
  stage.select<'diameter' | 'area'>('sizeMode', {
    options: [
      { value: 'diameter', label: 'diameter' },
      { value: 'area', label: 'area' },
    ],
    value: sizeMode,
    onChange: (v) => ((sizeMode = v), redraw()),
  });
  if (stage.preview) stage.every(1800, (i) => {
    sizeMode = i % 2 === 0 ? 'area' : 'diameter';
    maxSize = 40 + (i % 3) * 20;
    redraw();
  });
  return stage.dispose;
}
