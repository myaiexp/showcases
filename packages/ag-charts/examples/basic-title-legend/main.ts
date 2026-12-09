// Title, Subtitle and Legend: chart text and the legend position
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Position = 'bottom' | 'right' | 'top' | 'left';
const POSITIONS: Position[] = ['bottom', 'right', 'top', 'left'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const options = (position: Position): AgChartOptions => ({
    title: { text: 'Ice Cream Sales' },
    subtitle: { text: 'Data from 2022' },
    data: [
      { month: 'Jan', vanilla: 120, chocolate: 90 },
      { month: 'Mar', vanilla: 190, chocolate: 150 },
      { month: 'May', vanilla: 410, chocolate: 360 },
      { month: 'Jul', vanilla: 640, chocolate: 520 },
      { month: 'Sep', vanilla: 450, chocolate: 400 },
    ],
    series: [
      { type: 'bar', xKey: 'month', yKey: 'vanilla', yName: 'Vanilla' },
      { type: 'bar', xKey: 'month', yKey: 'chocolate', yName: 'Chocolate' },
    ],
    legend: { position },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('bottom') }));

  const set = (position: Position) => {
    if (!stage.preview) stage.say(`legend.position: '${position}'`);
    void chart.update({ ...stage.options, ...options(position) });
  };
  if (!stage.preview) stage.say("legend.position: 'bottom'");
  stage.select<Position>('Legend position', {
    options: POSITIONS.map((p) => ({ value: p, label: p })),
    value: 'bottom',
    onChange: set,
  });
  if (stage.preview) stage.every(1800, (i) => set(POSITIONS[(i + 1) % POSITIONS.length]!));
  return stage.dispose;
}
