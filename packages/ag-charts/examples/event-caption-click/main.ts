// Caption Click Events: click listeners on title, subtitle and footnote
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { make: 'Audi', sold: 410 },
  { make: 'Ford', sold: 620 },
  { make: 'Kia', sold: 380 },
  { make: 'Fiat', sold: 270 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click the title, subtitle or footnote.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Number of Cars Sold', listeners: { click: () => note('[title] its own listener') } },
      subtitle: { text: 'Click any caption' },
      footnote: { text: 'Source: dealer records' },
      data,
      legend: { enabled: false },
      series: [{ type: 'bar', xKey: 'make', yKey: 'sold', yName: 'Sold' }],
      listeners: { captionClick: ({ captionType, text }) => note(`[chart] ${captionType}: "${text}"`) },
    }),
  );
  if (stage.preview) {
    // Captions are plain canvas text with a keyboard-focusable element: activate them with the DOM.
    stage.every(1500, (i) => {
      const els = stage.root.querySelectorAll<HTMLElement>('.ag-charts-proxy-elem:not(.ag-charts-proxy-legend-toolbar *)');
      els[i % Math.max(1, els.length)]?.click();
    });
  }
  return stage.dispose;
}
