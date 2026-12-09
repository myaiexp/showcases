// Scatter Clusters: three scatter series of 400 points, each with its own marker shape
import { AgCharts, type AgScatterSeriesOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { normal, seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

// Three made-up kinds of fish: each clusters around its own length and weight.
const KINDS = [
  { title: 'Perch', length: 24, weight: 300, spread: 0.18, shape: 'circle', fill: '#4fc3f7' },
  { title: 'Pike', length: 52, weight: 1100, spread: 0.2, shape: 'triangle', fill: '#ffb74d' },
  { title: 'Bream', length: 36, weight: 700, spread: 0.12, shape: 'square', fill: '#ba68c8' },
] as const;

const rand = seeded(9);
const fish = (length: number, weight: number, spread: number) =>
  Array.from({ length: 400 }, () => {
    const size = Math.exp(normal(rand, 0, spread));
    return {
      length: Math.round(length * size * 10) / 10,
      // Weight grows with the cube of length, plus individual variation.
      weight: Math.round(weight * size ** 3 * Math.exp(normal(rand, 0, 0.12))),
    };
  });

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 480, hint: 'Hover a marker; click a legend item to hide a kind.' });

  const series: AgScatterSeriesOptions[] = KINDS.map((kind) => ({
    type: 'scatter',
    title: kind.title,
    data: fish(kind.length, kind.weight, kind.spread),
    xKey: 'length',
    xName: 'Length (cm)',
    yKey: 'weight',
    yName: 'Weight (g)',
    shape: kind.shape,
    size: 7,
    fill: kind.fill,
    fillOpacity: 0.55,
    stroke: kind.fill,
    strokeWidth: 1,
  }));

  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Length and weight of 1,200 fish' },
      series,
      axes: {
        x: { type: 'number', position: 'bottom', title: { text: 'Length (cm)' } },
        y: { type: 'number', position: 'left', title: { text: 'Weight (g)' } },
      },
      legend: { position: 'right' },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.play(async () => {
      for (;;) {
        await pointer.glide([[0.1, 0.92], [0.35, 0.8], [0.55, 0.6], [0.85, 0.15]], 5000);
        await pointer.glide([[0.85, 0.15], [0.1, 0.92]], 2500);
      }
    });
  }
  return stage.dispose;
}
