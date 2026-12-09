// Temperature Anomaly: one area coloured by style segments above and below zero
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { normal, seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

// A made-up yearly anomaly against a baseline: flat, then warming faster after 1970.
const rand = seeded(5);
const years = Array.from({ length: 2026 - 1880 + 1 }, (_, i) => 1880 + i);
const raw = years.map((year) => {
  const trend = year < 1970 ? -0.25 + (year - 1880) * 0.002 : -0.07 + (year - 1970) * 0.022;
  return trend + normal(rand, 0, 0.11);
});
// A ten-year rolling mean smooths the noise into the trend line.
const data = years.map((year, i) => {
  const window = raw.slice(Math.max(0, i - 9), i + 1);
  return {
    year,
    anomaly: Math.round(raw[i]! * 100) / 100,
    mean: Math.round((window.reduce((a, b) => a + b, 0) / window.length) * 100) / 100,
  };
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Warm years fill red and cool years blue: one series, two segments on the y axis.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Yearly temperature anomaly' },
      subtitle: { text: 'Difference from the baseline in °C (made-up data)' },
      data,
      series: [
        {
          type: 'area',
          xKey: 'year',
          yKey: 'anomaly',
          yName: 'Anomaly',
          // The series colours apply above 0; the segment below 0 swaps them.
          fill: '#ef5350',
          stroke: '#ef5350',
          fillOpacity: 0.55,
          strokeWidth: 1,
          segmentation: {
            key: 'y',
            segments: [{ stop: 0, fill: '#42a5f5', stroke: '#42a5f5' }],
          },
        },
        {
          type: 'line',
          xKey: 'year',
          yKey: 'mean',
          yName: '10-year mean',
          stroke: '#fff3c4',
          strokeWidth: 2.5,
          marker: { enabled: false },
          interpolation: { type: 'smooth' },
        },
      ],
      axes: {
        x: { type: 'number', nice: false, label: { formatter: ({ value }) => String(value) } },
        y: {
          type: 'number',
          label: { formatter: ({ value }) => `${value > 0 ? '+' : ''}${value.toFixed(1)}°` },
          crossLines: [{ type: 'line', value: 0, stroke: '#cfd8dc', strokeWidth: 1 }],
        },
      },
      legend: { position: 'bottom' },
    }),
  );

  return stage.dispose;
}
