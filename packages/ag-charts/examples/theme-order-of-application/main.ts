// Order of Application: chart options beat overrides and params
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', value: 12 },
  { month: 'Feb', value: 19 },
  { month: 'Mar', value: 15 },
];
const LEVELS = ['baseTheme only', '+ params.textColor (blue)', '+ overrides (green)', '+ chart option (pink)'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (level: number): AgChartOptions => ({
    title: level >= 3 ? { text: LEVELS[level]!, color: 'pink' } : { text: LEVELS[level]! },
    data,
    legend: { enabled: false },
    theme: {
      baseTheme: 'ag-default-dark',
      ...(level >= 1 ? { params: { textColor: 'dodgerblue' } } : {}),
      ...(level >= 2 ? { overrides: { common: { title: { color: 'limegreen' } } } } : {}),
    },
    series: [{ type: 'bar', xKey: 'month', yKey: 'value', yName: 'Value' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(0) }));
  const apply = (n: number) => void chart.update({ ...stage.options, ...options(n % LEVELS.length) });
  stage.select('Levels applied', { options: LEVELS.map((l, i) => ({ value: i, label: l })), value: 0, onChange: apply });
  if (stage.preview) stage.every(1500, (i) => apply(i + 1));
  return stage.dispose;
}
