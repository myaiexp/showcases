// Colour Formats: hex, rgb, hsl and named colours on series fills
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', hex: 40, rgba: 52, hsl: 31, named: 46 },
  { quarter: 'Q2', hex: 48, rgba: 44, hsl: 39, named: 51 },
  { quarter: 'Q3', hex: 55, rgba: 60, hsl: 44, named: 38 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Four ways to write a colour' },
      data,
      series: [
        { type: 'bar', xKey: 'quarter', yKey: 'hex', yName: "'#4878d0'", fill: '#4878d0' },
        { type: 'bar', xKey: 'quarter', yKey: 'rgba', yName: "'rgba(238, 132, 52, 0.7)'", fill: 'rgba(238, 132, 52, 0.7)' },
        { type: 'bar', xKey: 'quarter', yKey: 'hsl', yName: "'hsl(145, 63%, 42%)'", fill: 'hsl(145, 63%, 42%)' },
        { type: 'bar', xKey: 'quarter', yKey: 'named', yName: "'mediumpurple'", fill: 'mediumpurple' },
      ],
      legend: { position: 'bottom' },
    }),
  );
  return stage.dispose;
}
