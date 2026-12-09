// Emoji in Text: emoji mixed with text in labels and titles
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { market: 'Tokyo', score: 88 },
  { market: 'Lagos', score: 74 },
  { market: 'Lima', score: 69 },
  { market: 'Oslo', score: 91 },
];
const NUMBERS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: {
        text: [
          { text: '📈 ', fontSize: 24, verticalAlign: 'middle' },
          { text: 'Top Markets 2025', fontWeight: 'bold' },
          { text: ' ⭐', fontSize: 24, verticalAlign: 'middle' },
        ],
      },
      data,
      legend: { enabled: false },
      axes: {
        x: {
          type: 'category',
          position: 'bottom',
          label: {
            formatter: ({ value }) => [
              { text: `${NUMBERS[data.findIndex((d) => d.market === value)] ?? ''} `, fontSize: 18, verticalAlign: 'middle' },
              { text: String(value), fontWeight: 'bold', verticalAlign: 'middle' },
            ],
          },
        },
        y: { type: 'number', position: 'left' },
      },
      series: [{ type: 'bar', xKey: 'market', yKey: 'score', yName: 'Score' }],
    }),
  );
  return stage.dispose;
}
