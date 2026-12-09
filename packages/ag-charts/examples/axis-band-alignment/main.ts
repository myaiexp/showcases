// Axis Band Alignment: where fixed-width bars sit on a category axis
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Align = 'justify' | 'start' | 'center' | 'end';
const ALIGNS: Align[] = ['start', 'center', 'end', 'justify'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (bandAlignment: Align): AgChartOptions => ({
    data: [
      { team: 'Red', points: 42 },
      { team: 'Blue', points: 58 },
      { team: 'Green', points: 36 },
      { team: 'Gold', points: 64 },
    ],
    // A fixed width: the bands now shrink to the bars unless the alignment is justify.
    series: [{ type: 'bar', xKey: 'team', yKey: 'points', width: 40 }],
    axes: { x: { type: 'category', bandAlignment } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('start') }));
  const set = (a: Align) => {
    if (!stage.preview) stage.say(`bandAlignment: '${a}'`);
    void chart.update({ ...stage.options, ...build(a) });
  };
  set('start');
  stage.select<Align>('bandAlignment', { options: ALIGNS.map((value) => ({ value, label: value })), value: 'start', onChange: set });
  if (stage.preview) stage.every(1500, (i) => set(ALIGNS[(i + 1) % 4]!));
  return stage.dispose;
}
