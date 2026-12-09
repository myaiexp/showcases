// Saving and Restoring State: getState() and setState() keep legend visibility
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', web: 310, store: 190, partner: 80 },
  { quarter: 'Q2', web: 360, store: 175, partner: 95 },
  { quarter: 'Q3', web: 420, store: 168, partner: 110 },
  { quarter: 'Q4', web: 510, store: 160, partner: 140 },
];
const KEYS = ['web', 'store', 'partner'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click legend items, press Save, change the legend again, then Restore.' });
  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: KEYS.map((yKey) => ({ type: 'bar' as const, xKey: 'quarter', yKey, yName: yKey })),
    }),
  );
  let saved = chart.getState();
  const save = () => {
    saved = chart.getState();
    stage.say(`saved: ${JSON.stringify(saved.legend?.map((l) => l.visible))}`);
  };
  const restore = () => {
    void chart.setState(saved);
    stage.say('restored');
  };
  stage.button('Save', { onClick: save });
  stage.button('Restore', { onClick: restore });
  if (stage.preview) stage.every(1500, (i) => {
    if (i % 4 === 0) save();
    else if (i % 4 === 3) restore();
    else {
      // Hide a different series each time, as a click on the legend would.
      const hidden = KEYS[i % 4]!;
      void chart.setState({ ...chart.getState(), legend: KEYS.map((k) => ({ seriesId: k, itemId: k, visible: k !== hidden })) });
    }
  });
  return stage.dispose;
}
