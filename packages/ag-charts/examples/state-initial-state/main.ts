// Initial State: initialState creates the chart with series hidden
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { year: '2021', tate: 120, louvre: 340, prado: 90 },
  { year: '2022', tate: 160, louvre: 380, prado: 120 },
  { year: '2023', tate: 210, louvre: 410, prado: 150 },
  { year: '2024', tate: 250, louvre: 450, prado: 190 },
];
const IDS = ['tate', 'louvre', 'prado'] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const hidden = new Set<string>(['louvre']);
  const options = () => ({
    title: { text: `hidden: ${[...hidden].join(', ') || 'none'}` },
    data,
    series: IDS.map((id) => ({ type: 'line' as const, id, xKey: 'year', yKey: id, yName: id })),
    initialState: { legend: IDS.map((id) => ({ seriesId: id, visible: !hidden.has(id) })) },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options() }));
  const toggle = (id: string) => {
    if (hidden.has(id)) hidden.delete(id);
    else hidden.add(id);
    void chart.update({ ...stage.options, ...options() });
  };
  for (const id of IDS) stage.button(`Toggle ${id}`, { onClick: () => toggle(id) });
  if (stage.preview) stage.every(1500, (i) => toggle(IDS[i % 3]!));
  return stage.dispose;
}
