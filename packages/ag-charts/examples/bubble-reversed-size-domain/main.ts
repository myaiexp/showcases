// Reversed Bubble Size Domain: sizeDomain bounds swapped so small values grow
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { ship: 'Aurora', speed: 18, range: 4200, price: 12 },
  { ship: 'Borea', speed: 22, range: 3100, price: 34 },
  { ship: 'Calypso', speed: 25, range: 2800, price: 58 },
  { ship: 'Delphi', speed: 20, range: 3900, price: 21 },
  { ship: 'Echo', speed: 28, range: 2200, price: 82 },
  { ship: 'Fathom', speed: 16, range: 4600, price: 9 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (reversed: boolean) => ({
    title: { text: reversed ? 'sizeDomain: [100, 0]' : 'sizeDomain: [0, 100]' },
    data,
    legend: { enabled: false },
    series: [
      {
        type: 'bubble' as const,
        xKey: 'speed',
        xName: 'Speed',
        yKey: 'range',
        yName: 'Range',
        sizeKey: 'price',
        sizeName: 'Price',
        labelKey: 'ship',
        label: { enabled: true },
        minSize: 6,
        maxSize: 50,
        sizeDomain: (reversed ? [100, 0] : [0, 100]) as [number, number],
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));
  stage.toggle('Reversed', { checked: true, onChange: (on) => void chart.update({ ...stage.options, ...options(on) }) });
  if (stage.preview) stage.every(2200, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 1) }));
  return stage.dispose;
}
