// Line Interpolation: straight, smooth and stepped lines
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 9 }, (_, i) => ({ day: `D${i + 1}`, temp: [4, 9, 6, 14, 11, 19, 15, 22, 18][i]! }));
const TYPES = ['linear', 'smooth', 'step'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (type: (typeof TYPES)[number]) => ({
    title: { text: `interpolation: ${type}` },
    data,
    legend: { enabled: false },
    series: [{ type: 'line' as const, xKey: 'day', yKey: 'temp', yName: 'Temperature', interpolation: { type } }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('smooth') }));
  const apply = (t: (typeof TYPES)[number]) => void chart.update({ ...stage.options, ...options(t) });
  stage.select('Type', { options: TYPES.map((t) => ({ value: t, label: t })), value: 'smooth', onChange: apply });
  if (stage.preview) stage.every(1800, (i) => apply(TYPES[i % 3]!));
  return stage.dispose;
}
