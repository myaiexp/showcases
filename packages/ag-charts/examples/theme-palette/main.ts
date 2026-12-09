// Theme Palette: palette.fills and palette.strokes colour the data
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', a: 24, b: 18, c: 12, d: 20, e: 9 },
  { quarter: 'Q2', a: 28, b: 20, c: 15, d: 18, e: 12 },
  { quarter: 'Q3', a: 35, b: 22, c: 19, d: 25, e: 14 },
];
const PALETTES = {
  ocean: { fills: ['#006f9b', '#ff7faa', '#00994d', '#ff8833', '#00a0dd'], strokes: ['#003f58', '#934962', '#004a25', '#914d1d', '#006288'] },
  sunrise: { fills: ['#ff6b6b', '#ffa94d', '#ffd43b', '#8ce99a', '#74c0fc'], strokes: ['#c92a2a', '#d9480f', '#e67700', '#2b8a3e', '#1971c2'] },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const options = (name: keyof typeof PALETTES) => ({
    title: { text: `palette: ${name}` },
    data,
    theme: { baseTheme: 'ag-default-dark' as const, palette: PALETTES[name] },
    series: ['a', 'b', 'c', 'd', 'e'].map((yKey) => ({ type: 'bar' as const, xKey: 'quarter', yKey, yName: yKey.toUpperCase() })),
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options('ocean') }));
  const names = Object.keys(PALETTES) as (keyof typeof PALETTES)[];
  const apply = (n: keyof typeof PALETTES) => void chart.update({ ...stage.options, ...options(n) });
  stage.select('Palette', { options: names.map((n) => ({ value: n, label: n })), value: 'ocean', onChange: apply });
  if (stage.preview) stage.every(1800, (i) => apply(names[(i + 1) % names.length]!));
  return stage.dispose;
}
