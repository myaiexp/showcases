// Axis Label Rotation: none, fixed or automatic rotation of crowded labels
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

type Mode = 'none' | 'fixed' | 'auto';
const MODES: Mode[] = ['auto', 'fixed', 'none'];
const NAMES = ['Ashford-North', 'Brackley-East', 'Caldwell-South', 'Dunmore-West', 'Elmswood-Central', 'Fairhaven-Heights', 'Glenrock-Valley', 'Harrowgate-Park'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const rand = seeded(2);
  const data = NAMES.map((site) => ({ site, readings: Math.round(30 + rand() * 70) }));

  const build = (mode: Mode): AgChartOptions => ({
    data,
    series: [{ type: 'bar', xKey: 'site', yKey: 'readings', yName: 'Readings' }],
    axes: {
      x: {
        type: 'category',
        label:
          mode === 'fixed'
            ? { rotation: 45, autoRotate: false, avoidCollisions: false }
            : mode === 'auto'
              ? { autoRotate: true, autoRotateAngle: 300 }
              : { autoRotate: false },
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('auto') }));
  const set = (m: Mode) => {
    if (!stage.preview)
      stage.say(m === 'fixed' ? 'label.rotation: 45' : m === 'auto' ? 'label.autoRotate: true, autoRotateAngle: 300' : 'label.autoRotate: false');
    void chart.update({ ...stage.options, ...build(m) });
  };
  set('auto');
  stage.select<Mode>('Rotation', {
    options: [
      { value: 'auto', label: 'Automatic (autoRotateAngle 300)' },
      { value: 'fixed', label: 'Fixed (rotation 45)' },
      { value: 'none', label: 'None (autoRotate off)' },
    ],
    value: 'auto',
    onChange: set,
  });
  if (stage.preview) stage.every(1600, (i) => set(MODES[(i + 1) % 3]!));
  return stage.dispose;
}
