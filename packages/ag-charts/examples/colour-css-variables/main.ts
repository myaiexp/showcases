// CSS Variable Colours: change a CSS variable and the chart re-renders
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', online: 120, retail: 90 },
  { month: 'Feb', online: 150, retail: 84 },
  { month: 'Mar', online: 170, retail: 96 },
  { month: 'Apr', online: 210, retail: 88 },
];
const PALETTES = [
  { '--demo-bg': '#16213a', '--demo-fg': '#e8eefc', '--demo-online': '#5aa9ff', '--demo-retail': '#ffb454' },
  { '--demo-bg': '#2a1a2e', '--demo-fg': '#f7e6ff', '--demo-online': '#ff6bd5', '--demo-retail': '#7bffb2' },
  { '--demo-bg': '#f3efe4', '--demo-fg': '#2b2b2b', '--demo-online': '#0d7680', '--demo-retail': '#c4452d' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const apply = (i: number) => {
    const palette = PALETTES[i % PALETTES.length]!;
    for (const [name, value] of Object.entries(palette)) stage.root.style.setProperty(name, value);
  };
  apply(0);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      // Colours reference variables: no update() is needed when they change.
      theme: { baseTheme: 'ag-default-dark', params: { backgroundColor: 'var(--demo-bg)', foregroundColor: 'var(--demo-fg)' } },
      series: [
        { type: 'bar', xKey: 'month', yKey: 'online', yName: 'Online', fill: 'var(--demo-online)' },
        { type: 'bar', xKey: 'month', yKey: 'retail', yName: 'Retail', fill: 'var(--demo-retail)' },
      ],
    }),
  );
  stage.button('Next palette', { onClick: (() => { let n = 0; return () => apply(++n); })() });
  if (stage.preview) stage.every(1800, (i) => apply(i + 1));
  return stage.dispose;
}
