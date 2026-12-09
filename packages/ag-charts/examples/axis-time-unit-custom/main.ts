// Unit Time: Custom Unit: an explicit unit for data with gaps, and weekly data
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Mode = 'inferred' | 'day' | 'week';

const DAY = 86_400_000;
const START = Date.UTC(2024, 0, 1); // a Monday
// Daily readings with several days missing.
const daily = [0, 1, 2, 5, 6, 7, 9, 10, 14, 15].map((d, i) => ({ date: new Date(START + d * DAY), visits: 30 + ((i * 17) % 40) }));
// One reading per week.
const weekly = Array.from({ length: 8 }, (_, w) => ({ date: new Date(START + w * 7 * DAY), visits: 120 + ((w * 37) % 90) }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const build = (mode: Mode): AgChartOptions => ({
    data: mode === 'week' ? weekly : daily,
    series: [{ type: 'bar', xKey: 'date', yKey: 'visits', yName: 'Visits' }],
    axes: {
      x: {
        type: 'unit-time',
        // inferred: no unit given. day: every day is a band, so gaps show as empty bands.
        // week: a day unit with step 7, counting weeks from a Monday epoch.
        unit:
          mode === 'day'
            ? 'day'
            : mode === 'week'
              ? { unit: 'day', step: 7, epoch: new Date(START) }
              : undefined,
        label: { format: '%d %b' },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('inferred') }));
  const set = (mode: Mode) => {
    if (!stage.preview) stage.say(mode === 'inferred' ? 'No unit: inferred from the data' : mode === 'day' ? "unit: 'day'" : "unit: { unit: 'day', step: 7, epoch }");
    void chart.update({ ...stage.options, ...build(mode) });
  };
  set('inferred');
  stage.select<Mode>('Axis unit', {
    options: [
      { value: 'inferred', label: 'Daily data, inferred unit' },
      { value: 'day', label: "Daily data, unit: 'day'" },
      { value: 'week', label: 'Weekly data, step 7' },
    ],
    value: 'inferred',
    onChange: set,
  });
  if (stage.preview) stage.every(1600, (i) => set((['inferred', 'day', 'week'] as Mode[])[(i + 1) % 3]!));
  return stage.dispose;
}
