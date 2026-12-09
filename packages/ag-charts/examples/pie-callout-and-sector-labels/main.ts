// Pie Callout and Sector Labels: calloutLabelKey outside, sectorLabelKey inside
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { asset: 'Stocks', amount: 60000 },
  { asset: 'Bonds', amount: 40000 },
  { asset: 'Cash', amount: 7000 },
  { asset: 'Gold', amount: 0 },
  { asset: 'Land', amount: 5000 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (minAngle: number) => ({
    title: { text: `calloutLabel.minAngle: ${minAngle}` },
    data,
    legend: { enabled: false },
    series: [
      {
        type: 'pie' as const,
        angleKey: 'amount',
        calloutLabelKey: 'asset',
        sectorLabelKey: 'amount',
        calloutLabel: { minAngle },
        sectorLabel: { color: 'white', fontWeight: 'bold' as const, formatter: ({ value }: { value: number }) => `${Math.round(value / 1000)}k` },
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(0) }));
  stage.select('minAngle', {
    options: [
      { value: 0, label: '0 (show all)' },
      { value: 20, label: '20 (default)' },
    ],
    value: 0,
    onChange: (v) => void chart.update({ ...stage.options, ...options(v) }),
  });
  if (stage.preview) stage.every(2200, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 0 ? 20 : 0) }));
  return stage.dispose;
}
