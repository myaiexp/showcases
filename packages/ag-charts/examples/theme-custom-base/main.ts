// Custom Theme on a Base Theme: baseTheme plus a few overrides
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { team: 'Alpha', points: 62 },
  { team: 'Beta', points: 48 },
  { team: 'Gamma', points: 71 },
  { team: 'Delta', points: 55 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Custom theme' },
      subtitle: { text: 'baseTheme: ag-default-dark' },
      data,
      legend: { enabled: false },
      theme: {
        baseTheme: 'ag-default-dark',
        params: { accentColor: '#f7b32b' },
        overrides: { common: { title: { fontSize: 26 } } },
      },
      series: [{ type: 'bar', xKey: 'team', yKey: 'points', yName: 'Points' }],
    }),
  );
  return stage.dispose;
}
