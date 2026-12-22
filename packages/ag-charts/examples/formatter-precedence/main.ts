// Formatter Precedence: axis label.formatter, then chart formatter, then defaults
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar: the tooltip format follows the layer that is on.' });
  let globalOn = true;
  let axisOn = false;
  const build = (): AgChartOptions => ({
    data: [
      { city: 'Oslo', temp: 4.2 },
      { city: 'Lima', temp: 19.6 },
      { city: 'Kyoto', temp: 15.9 },
      { city: 'Cairo', temp: 22.4 },
    ],
    series: [{ type: 'bar', xKey: 'city', yKey: 'temp', yName: 'Mean temperature' }],
    // Layer 2: the chart formatter, used where the axis has no formatter of its own.
    formatter: globalOn ? (p) => (p.type === 'number' ? `${Number(p.value).toFixed(1)} °C` : undefined) : undefined,
    axes: {
      y: {
        type: 'number',
        // Layer 1: the axis label formatter wins on this axis (and the tooltip inherits it).
        label: axisOn ? { formatter: ({ value }) => `${Math.round(value * 1.8 + 32)} °F` } : {},
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    const winner = axisOn ? 'axes.y.label.formatter (°F)' : globalOn ? 'chart formatter (°C)' : 'defaults';
    if (!stage.preview) stage.say(`Numbers come from: ${winner}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.toggle('Chart formatter', { checked: globalOn, onChange: (on) => ((globalOn = on), apply()) });
  stage.toggle('Axis label.formatter', { checked: axisOn, onChange: (on) => ((axisOn = on), apply()) });
  if (stage.preview) stage.every(1500, (i) => {
    globalOn = i % 4 !== 3;
    axisOn = i % 4 === 2;
    apply();
  });
  return stage.dispose;
}
