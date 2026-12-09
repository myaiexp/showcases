// Title, Subtitle and Footnote Spacing: spacing pushes the components apart
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { fruit: 'Apples', kilos: 120 },
  { fruit: 'Pears', kilos: 85 },
  { fruit: 'Plums', kilos: 64 },
  { fruit: 'Cherries', kilos: 42 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let titleSpacing = 10;
  let footSpacing = 10;
  const options = () => ({
    data,
    title: { text: 'Orchard harvest', spacing: titleSpacing },
    subtitle: { text: 'Kilograms picked this week' },
    footnote: { text: 'Source: orchard log', spacing: footSpacing },
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'fruit', yKey: 'kilos', yName: 'Kilos' }],
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, ...options() });
  stage.slider('title.spacing', { min: 0, max: 60, step: 2, value: titleSpacing, onInput: (v) => ((titleSpacing = v), redraw()) });
  stage.slider('footnote.spacing', { min: 0, max: 60, step: 2, value: footSpacing, onInput: (v) => ((footSpacing = v), redraw()) });
  if (stage.preview) stage.every(150, (i) => {
    titleSpacing = Math.round(30 * (1 + Math.sin(i / 6)) / 2);
    footSpacing = Math.round(30 * (1 + Math.cos(i / 6)) / 2);
    redraw();
  });
  return stage.dispose;
}
