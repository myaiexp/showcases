// High-Frequency Updates: a transaction every frame, rolling or append only
import { AgCharts, type AgCartesianSeriesOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

type Kind = 'line' | 'area' | 'scatter';
type Mode = 'rolling' | 'append';

const series = (kind: Kind): AgCartesianSeriesOptions =>
  kind === 'scatter'
    ? { type: 'scatter', xKey: 't', yKey: 'v', yName: 'Signal', size: 3 }
    : { type: kind, xKey: 't', yKey: 'v', yName: 'Signal', marker: { enabled: false } };

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Every frame adds new points; rolling also removes the oldest ones.' });
  const SIZE = stage.preview ? 400 : 1500;
  const PER_FRAME = 3;
  const rand = seeded(2);
  let t = 0;
  let v = 0;
  const point = () => {
    v += (rand() - 0.5) * 4;
    return { t: t++, v: Math.round(v * 100) / 100 };
  };
  let points = Array.from({ length: SIZE }, point);

  let kind: Kind = 'line';
  let mode: Mode = 'rolling';
  const build = () =>
    stage.own(
      AgCharts.create({
        ...stage.options,
        data: points,
        series: [series(kind)],
        axes: { x: { type: 'number', nice: false }, y: { type: 'number' } },
        legend: { enabled: false },
      }),
    );
  let chart = build();
  let busy = false;

  stage.frame(() => {
    if (busy) return;
    const added = Array.from({ length: PER_FRAME }, point);
    points.push(...added);
    const removed = mode === 'rolling' ? points.splice(0, PER_FRAME) : [];
    busy = true;
    chart.applyTransaction({ add: added, remove: removed }).finally(() => (busy = false));
    if (points.length > 12_000) {
      // Append mode would grow without end: start again from a short window.
      points = points.slice(-SIZE);
      stage.drop(chart);
      chart = build();
    }
  });

  const rebuild = () => {
    stage.drop(chart);
    chart = build();
    if (!stage.preview) stage.say(`${kind}, ${mode}`);
  };
  if (!stage.preview) stage.say(`${kind}, ${mode}`);
  stage.select<Kind>('Series', {
    options: [
      { value: 'line', label: 'Line' },
      { value: 'area', label: 'Area' },
      { value: 'scatter', label: 'Scatter' },
    ],
    value: kind,
    onChange: (k) => {
      kind = k;
      rebuild();
    },
  });
  stage.select<Mode>('Mode', {
    options: [
      { value: 'rolling', label: 'Rolling window' },
      { value: 'append', label: 'Append only' },
    ],
    value: mode,
    onChange: (m) => {
      mode = m;
      rebuild();
    },
  });
  return stage.dispose;
}
