// Line over Time: Date values on a time axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const t0 = Date.parse('2026-03-01T00:00:00Z');
const data = Array.from({ length: 48 }, (_, i) => ({
  time: new Date(t0 + i * 3_600_000),
  indoor: Math.round((20 + Math.sin(i / 6) * 1.5 + i * 0.02) * 10) / 10,
  outdoor: Math.round((7 + Math.sin((i - 8) / 7.6) * 6) * 10) / 10,
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Temperature sensors' },
      data,
      series: [
        { type: 'line', xKey: 'time', yKey: 'indoor', yName: 'Indoor', marker: { enabled: false } },
        { type: 'line', xKey: 'time', yKey: 'outdoor', yName: 'Outdoor', marker: { enabled: false } },
      ],
      axes: {
        x: { type: 'time', position: 'bottom' },
        y: { type: 'number', position: 'left', title: { text: '°C' } },
      },
    }),
  );
  return stage.dispose;
}
