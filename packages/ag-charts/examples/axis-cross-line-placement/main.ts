// Cross Line Label Placement: label.placement on a line and a range
import { AgCharts, type AgChartOptions, type AgCrossLineLabelPosition } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const LINE_PLACEMENTS: AgCrossLineLabelPosition[] = ['left-top' as AgCrossLineLabelPosition, 'top', 'bottom', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right'];
const RANGE_PLACEMENTS: AgCrossLineLabelPosition[] = ['inside-top-left', 'inside-top', 'inside-top-right', 'inside', 'inside-bottom', 'top', 'bottom'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Both selects change where a label sits against its cross line.' });
  const rand = seeded(24);
  let v = 190;
  const data = Array.from({ length: 12 }, (_, month) => {
    v += (rand() - 0.5) * 20;
    return { date: new Date(2025, month, 1), sales: Math.round(v) };
  });

  const build = (line: AgCrossLineLabelPosition, range: AgCrossLineLabelPosition): AgChartOptions => ({
    data,
    series: [{ type: 'line', xKey: 'date', yKey: 'sales', yName: 'Sales' }],
    axes: {
      x: {
        type: 'time',
        crossLines: [{ type: 'line', value: new Date(2025, 8, 1), label: { text: 'Launch', placement: line } }],
      },
      y: {
        type: 'number',
        crossLines: [{ type: 'range', range: [180, 210], label: { text: 'Baseline', placement: range } }],
      },
    },
  });
  let line = LINE_PLACEMENTS[1]!;
  let range = RANGE_PLACEMENTS[0]!;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(line, range) }));
  const apply = () => {
    if (!stage.preview) stage.say(`line label: '${line}', range label: '${range}'`);
    void chart.update({ ...stage.options, ...build(line, range) });
  };
  apply();
  stage.select<AgCrossLineLabelPosition>('Line label', {
    options: LINE_PLACEMENTS.filter((p) => !p.startsWith('inside')).map((value) => ({ value, label: value })),
    value: line,
    onChange: (p) => {
      line = p;
      apply();
    },
  });
  stage.select<AgCrossLineLabelPosition>('Range label', {
    options: RANGE_PLACEMENTS.map((value) => ({ value, label: value })),
    value: range,
    onChange: (p) => {
      range = p;
      apply();
    },
  });
  if (stage.preview) {
    stage.every(1300, (i) => {
      range = RANGE_PLACEMENTS[(i + 1) % RANGE_PLACEMENTS.length]!;
      line = LINE_PLACEMENTS[1 + (i % 3)]!;
      apply();
    });
  }
  return stage.dispose;
}
