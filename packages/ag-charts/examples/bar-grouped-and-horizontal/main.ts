// Grouped and Horizontal Bars: bars sit side by side, vertical or horizontal
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', iphone: 48, mac: 22, ipad: 16, wearables: 14, services: 20 },
  { quarter: 'Q2', iphone: 52, mac: 24, ipad: 14, wearables: 12, services: 23 },
  { quarter: 'Q3', iphone: 44, mac: 26, ipad: 18, wearables: 15, services: 25 },
  { quarter: 'Q4', iphone: 66, mac: 28, ipad: 20, wearables: 19, services: 28 },
];
const KEYS = [['iphone', 'iPhone'], ['mac', 'Mac'], ['ipad', 'iPad'], ['wearables', 'Wearables'], ['services', 'Services']] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (direction: 'vertical' | 'horizontal') => ({
    data,
    series: KEYS.map(([yKey, yName]) => ({ type: 'bar' as const, direction, xKey: 'quarter', yKey, yName })),
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('vertical') }));
  stage.toggle('Horizontal', { checked: false, onChange: (on) => void chart.update({ ...stage.options, ...options(on ? 'horizontal' : 'vertical') }) });
  if (stage.preview) stage.every(2200, (i) => void chart.update({ ...stage.options, ...options(i % 2 === 0 ? 'horizontal' : 'vertical') }));
  return stage.dispose;
}
