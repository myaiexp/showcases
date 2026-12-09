// Key Features Tour: one chart gaining a feature at a time
import { AgCharts, type AgBarSeriesOptions, type AgChartOptions, type AgLineSeriesOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', sales: 112, returns: 8, satisfaction: 0.71 },
  { month: 'Feb', sales: 134, returns: 11, satisfaction: 0.74 },
  { month: 'Mar', sales: 171, returns: 9, satisfaction: 0.78 },
  { month: 'Apr', sales: 158, returns: 14, satisfaction: 0.73 },
  { month: 'May', sales: 203, returns: 12, satisfaction: 0.81 },
  { month: 'Jun', sales: 226, returns: 10, satisfaction: 0.85 },
];

const STEPS = [
  'Data and a series',
  'Axis titles',
  'Label formatter',
  'Secondary axis',
  'Legend position',
  'Cross line',
  'Conditional itemStyler',
];

/** Builds the chart options as they stand after `step` features have been switched on. */
function build(step: number): AgChartOptions {
  const sales: AgBarSeriesOptions = {
    type: 'bar',
    xKey: 'month',
    yKey: 'sales',
    yName: 'Sales',
    // Step 6: itemStyler recolours the bars that beat the target.
    itemStyler: step >= 6 ? ({ datum, fill }) => ({ fill: datum.sales > 200 ? '#4cd137' : fill }) : undefined,
  };
  const satisfaction: AgLineSeriesOptions = {
    type: 'line',
    xKey: 'month',
    yKey: 'satisfaction',
    yName: 'Satisfaction',
    yKeyAxis: 'score',
  };
  return {
    data,
    // Step 3: a second series on its own axis.
    series: step >= 3 ? [sales, satisfaction] : [sales],
    axes: {
      x: { type: 'category', title: step >= 1 ? { text: 'Month' } : undefined },
      y: {
        type: 'number',
        position: 'left',
        title: step >= 1 ? { text: 'Units sold' } : undefined,
        // Step 2: label.formatter adds the unit to every axis label.
        label: step >= 2 ? { formatter: ({ value }) => `${value} pcs` } : undefined,
        // Step 5: a cross line marks a target value.
        crossLines: step >= 5 ? [{ type: 'line', value: 200, stroke: '#ff6b6b', lineDash: [6, 4], label: { text: 'Target' } }] : [],
      },
      // Step 3: the `score` axis exists only once a series uses it (an unused axis logs a
      // warning); its formatter turns 0.8 into 80%.
      ...(step >= 3
        ? { score: { type: 'number', position: 'right', label: { formatter: ({ value }) => `${Math.round(value * 100)}%` } } }
        : {}),
    },
    legend: { enabled: step >= 3, position: step >= 4 ? 'top' : 'bottom' },
  };
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  let step = 0;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(step) }));

  const show = (next: number) => {
    step = next;
    if (!stage.preview) stage.say(`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`);
    void chart.update({ ...stage.options, ...build(step) });
  };
  show(0);
  stage.slider('Features', { min: 0, max: STEPS.length - 1, step: 1, value: 0, format: (v) => STEPS[v] ?? '', onInput: show });
  if (stage.preview) stage.every(1400, (i) => show((i + 1) % STEPS.length));
  return stage.dispose;
}
