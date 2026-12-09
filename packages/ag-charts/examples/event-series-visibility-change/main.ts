// Series Visibility Change Events: seriesVisibilityChange reports a toggled series
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { year: '2022', tate: 120, louvre: 340, prado: 90 },
  { year: '2023', tate: 160, louvre: 380, prado: 120 },
  { year: '2024', tate: 210, louvre: 410, prado: 150 },
];
const IDS = ['tate', 'louvre', 'prado'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click legend items to hide and show series.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: IDS.map((id) => ({ type: 'bar' as const, id, xKey: 'year', yKey: id, yName: id })),
      listeners: {
        seriesVisibilityChange: ({ seriesId, visible }) => note(`${seriesId} is now ${visible ? 'visible' : 'hidden'}`),
      },
    }),
  );
  if (stage.preview) {
    stage.every(1400, (i) => {
      const hidden = IDS[i % 3]!;
      void chart.setState({ ...chart.getState(), legend: IDS.map((id) => ({ seriesId: id, itemId: id, visible: id !== hidden })) });
    });
  }
  return stage.dispose;
}
