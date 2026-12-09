// Stacked and Normalised Bars: stacked, then normalizedTo 100
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', iphone: 48, mac: 22, ipad: 16, services: 20 },
  { quarter: 'Q2', iphone: 52, mac: 24, ipad: 14, services: 23 },
  { quarter: 'Q3', iphone: 44, mac: 26, ipad: 18, services: 25 },
  { quarter: 'Q4', iphone: 66, mac: 28, ipad: 20, services: 28 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (normalise: boolean) => ({
    title: { text: normalise ? 'normalizedTo: 100' : 'stacked' },
    data,
    series: ['iphone', 'mac', 'ipad', 'services'].map((yKey) => ({
      type: 'bar' as const,
      xKey: 'quarter',
      yKey,
      yName: yKey,
      stacked: true,
      normalizedTo: normalise ? 100 : undefined,
    })),
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(true) }));
  stage.toggle('normalizedTo: 100', { checked: true, onChange: (on) => void chart.update({ ...stage.options, ...options(on) }) });
  if (stage.preview) stage.every(2200, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 1) }));
  return stage.dispose;
}
