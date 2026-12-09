// Energy Mix: five stacked areas normalised to 100%, with smooth interpolation
import { AgCharts, type AgAreaSeriesOptions, type AgCartesianChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A made-up national electricity supply (TWh per year): coal fades, wind and solar take over.
const data = Array.from({ length: 2026 - 1990 + 1 }, (_, i) => {
  const year = 1990 + i;
  const k = i / 36;
  return {
    year,
    coal: Math.round(260 * (1 - k * 0.85)),
    gas: Math.round(80 + 120 * Math.sin(k * Math.PI * 0.9)),
    nuclear: Math.round(110 - 30 * k),
    wind: Math.round(2 + 190 * k ** 2.2),
    solar: Math.round(150 * k ** 3.4),
  };
});

const SOURCES: { key: keyof (typeof data)[number]; name: string; fill: string }[] = [
  { key: 'coal', name: 'Coal', fill: '#6d6d6d' },
  { key: 'gas', name: 'Gas', fill: '#ff8a65' },
  { key: 'nuclear', name: 'Nuclear', fill: '#9575cd' },
  { key: 'wind', name: 'Wind', fill: '#4fc3f7' },
  { key: 'solar', name: 'Solar', fill: '#ffd54f' },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Switch between shares and absolute output: the same series, with and without normalizedTo.' });

  const options = (normalised: boolean): AgCartesianChartOptions => ({
    title: { text: normalised ? 'Share of electricity supply' : 'Electricity supply (TWh)' },
    data,
    series: SOURCES.map(
      ({ key, name, fill }): AgAreaSeriesOptions => ({
        type: 'area',
        xKey: 'year',
        yKey: key,
        yName: name,
        stacked: true,
        // normalizedTo rescales every year's stack to sum to 100.
        normalizedTo: normalised ? 100 : undefined,
        interpolation: { type: 'smooth' },
        fill,
        fillOpacity: 0.85,
        stroke: fill,
        strokeWidth: 1,
      }),
    ),
    axes: {
      x: { type: 'number', position: 'bottom', nice: false, label: { formatter: ({ value }) => String(value) } },
      y: {
        type: 'number',
        position: 'left',
        label: { formatter: ({ value }) => (normalised ? `${value}%` : `${value}`) },
      },
    },
    legend: { position: 'right' },
  });

  let normalised = true;
  const chart = stage.own(AgCharts.create({ ...stage.options, ...options(normalised) }));
  const show = (v: boolean) => {
    normalised = v;
    void chart.update({ ...stage.options, ...options(normalised) });
  };
  stage.toggle('Normalised to 100%', { checked: normalised, onChange: show });
  if (stage.preview) stage.every(2500, () => show(!normalised));

  return stage.dispose;
}
