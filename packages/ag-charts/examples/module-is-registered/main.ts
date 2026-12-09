// Checking Registered Modules: chart.isModuleRegistered for each module
import { AgCharts, BarSeriesModule, CategoryAxisModule, NumberAxisModule } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const CHECKS = ['BarSeriesModule', 'CategoryAxisModule', 'LineSeriesModule', 'PieSeriesModule', 'ZoomModule'];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  const chart = stage.own(
    AgCharts.create(
      {
        ...stage.options,
        title: { text: 'Created with three modules' },
        data: [
          { city: 'Oslo', visitors: 31 },
          { city: 'Lima', visitors: 54 },
          { city: 'Kyoto', visitors: 72 },
          { city: 'Cairo', visitors: 45 },
        ],
        series: [{ type: 'bar', xKey: 'city', yKey: 'visitors' }],
      },
      { modules: [BarSeriesModule, CategoryAxisModule, NumberAxisModule] },
    ),
  );

  const lines = CHECKS.map((id) => `${id}: ${chart.isModuleRegistered(id)}`);
  if (!stage.preview) stage.say(lines.join('  |  '));
  stage.button('Check modules', { onClick: () => lines.forEach((l) => stage.log(`isModuleRegistered('${l.replace(': ', "') -> ")}`)) });
  return stage.dispose;
}
