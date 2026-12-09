// Image Fill Tiling: repeat tiles a small painted image
import { AgCharts, type AgChartOptions, type AgColorRepeat } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { paintTile } from './tile.ts';

const REPEATS: AgColorRepeat[] = ['repeat', 'repeat-x', 'repeat-y', 'no-repeat'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const url = paintTile(24);
  const build = (repeat: AgColorRepeat): AgChartOptions => ({
    data: [
      { crop: 'Wheat', tonnes: 780 },
      { crop: 'Rice', tonnes: 520 },
      { crop: 'Maize', tonnes: 1150 },
      { crop: 'Barley', tonnes: 150 },
    ],
    series: [
      {
        type: 'bar',
        xKey: 'crop',
        yKey: 'tonnes',
        yName: 'Harvest (kt)',
        fill: { type: 'image', url, repeat, width: 24, height: 24, fit: 'none', backgroundFill: '#26324a' },
      },
    ],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('repeat') }));
  const set = (repeat: AgColorRepeat) => {
    if (!stage.preview) stage.say(`fill.repeat: '${repeat}'`);
    void chart.update({ ...stage.options, ...build(repeat) });
  };
  set('repeat');
  stage.select<AgColorRepeat>('repeat', { options: REPEATS.map((value) => ({ value, label: value })), value: 'repeat', onChange: set });
  if (stage.preview) stage.every(1400, (i) => set(REPEATS[(i + 1) % 4]!));
  return stage.dispose;
}
