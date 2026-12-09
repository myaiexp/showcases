// Stack Groups with a Shared Legend: legendItemName toggles stacks together
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { year: '2023', euSoft: 40, euHard: 30, euServ: 20, usSoft: 55, usHard: 35, usServ: 25 },
  { year: '2024', euSoft: 46, euHard: 28, euServ: 24, usSoft: 60, usHard: 32, usServ: 29 },
  { year: '2025', euSoft: 52, euHard: 27, euServ: 29, usSoft: 68, usHard: 30, usServ: 33 },
];
const PRODUCTS = [['Software', 'Soft'], ['Hardware', 'Hard'], ['Services', 'Serv']] as const;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click a legend item: both stacks lose that product.' });
  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: (['eu', 'us'] as const).flatMap((region) =>
        PRODUCTS.map(([name, key]) => ({
          type: 'bar' as const,
          xKey: 'year',
          yKey: `${region}${key}`,
          yName: `${name} (${region.toUpperCase()})`,
          stackGroup: region.toUpperCase(),
          legendItemName: name,
          // Only the first stack's series show a legend item; the shared name toggles both.
          showInLegend: region === 'eu',
        })),
      ),
    }),
  );
  void chart;
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 3) + 0.3 + (i % 6 < 3 ? 0 : 0.4)) / 3, 0.7));
  }
  return stage.dispose;
}
