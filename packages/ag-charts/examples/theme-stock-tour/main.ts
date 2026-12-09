// Stock Themes Tour: all ten stock themes on one chart
import { AgCharts, type AgChartThemeName } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const THEMES = [
  'ag-default',
  'ag-default-dark',
  'ag-sheets',
  'ag-sheets-dark',
  'ag-polychroma',
  'ag-polychroma-dark',
  'ag-vivid',
  'ag-vivid-dark',
  'ag-material',
  'ag-material-dark',
] as const;
const data = [
  { month: 'Jan', web: 34, store: 21, partner: 12 },
  { month: 'Feb', web: 39, store: 24, partner: 15 },
  { month: 'Mar', web: 45, store: 22, partner: 18 },
  { month: 'Apr', web: 52, store: 27, partner: 17 },
  { month: 'May', web: 58, store: 31, partner: 22 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (theme: AgChartThemeName) => ({
    theme,
    title: { text: theme },
    data,
    series: [
      { type: 'bar' as const, xKey: 'month', yKey: 'web', yName: 'Web' },
      { type: 'bar' as const, xKey: 'month', yKey: 'store', yName: 'Store' },
      { type: 'line' as const, xKey: 'month', yKey: 'partner', yName: 'Partner' },
    ],
  });
  // `theme` comes after the stage options so it replaces the stage's dark default.
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('ag-vivid') }));
  const apply = (theme: AgChartThemeName) => void chart.update({ ...stage.options, ...options(theme) });
  stage.select('Theme', { options: THEMES.map((t) => ({ value: t, label: t })), value: 'ag-vivid', onChange: apply });
  if (stage.preview) stage.every(1500, (i) => apply(THEMES[(i + 1) % THEMES.length]!));
  return stage.dispose;
}
