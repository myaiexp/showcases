// Custom Overlay Text: overlays.text replaces the built-in messages
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { city: 'Lyon', temp: 14 },
  { city: 'Nice', temp: 19 },
  { city: 'Lille', temp: 11 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const states = ['loading', 'empty', 'data'] as const;
  const options = (state: (typeof states)[number]) => ({
    data: state === 'data' ? data : [],
    loading: state === 'loading',
    series: [{ type: 'bar' as const, xKey: 'city', yKey: 'temp', yName: 'Temperature' }],
    overlays: {
      loading: { text: 'Fetching the forecast...' },
      noData: { text: 'No forecast for this region' },
      noVisibleSeries: { text: 'Turn a series back on' },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('loading') }));
  const show = (i: number) => {
    const s = states[i % 3]!;
    stage.say(s);
    void chart.update({ ...stage.options, ...options(s) });
  };
  let n = 0;
  stage.say('loading');
  stage.button('Next state', { onClick: () => show(++n) });
  if (stage.preview) stage.every(2200, (i) => show(i + 1));
  return stage.dispose;
}
