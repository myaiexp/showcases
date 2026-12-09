// Item Styler: Axis Labels: colour each axis label from its value
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
/** Green for early months through to red for late ones. */
const heat = (month: string) => {
  const t = MONTHS.indexOf(month) / (MONTHS.length - 1);
  return `rgb(${lerp(0, 204, t)}, ${lerp(179, 41, t)}, ${lerp(71, 0, t)})`;
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: MONTHS.map((month, i) => ({ month, temp: Math.round(14 + 12 * Math.sin(((i - 3) / 12) * Math.PI * 2)) })),
      series: [{ type: 'bar', xKey: 'month', yKey: 'temp', yName: 'Temperature (°C)' }],
      axes: {
        x: {
          type: 'category',
          // Called once per label with the label's value.
          label: { itemStyler: (params) => ({ color: heat(String(params.value)) }) },
        },
        y: { type: 'number' },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 12) + 0.5) / 12, 0.6));
  }
  return stage.dispose;
}
