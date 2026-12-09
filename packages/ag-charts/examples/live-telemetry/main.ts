// Live Server Telemetry: a rolling window streamed in with applyTransaction every frame
import { AgCharts, type AgChartInstance } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

type Sample = { time: Date; cpu: number; memory: number };

const WINDOW = 240; // samples on screen
const STEP_MS = 250; // simulated time between samples

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'CPU turns red above 80%. Every 50 ms a transaction removes the oldest sample and adds a new one.' });

  // A simulated sensor: CPU wanders with bursts; memory creeps up until a collection frees 30%.
  const rand = seeded(3);
  let t = Date.UTC(2026, 11, 9, 12, 0, 0);
  let cpu = 45;
  let memory = 52;
  const next = (): Sample => {
    t += STEP_MS;
    cpu = Math.min(99, Math.max(5, cpu + (rand() - 0.5) * 9 + (rand() < 0.02 ? 30 : 0) - (cpu - 50) * 0.03));
    memory = memory > 88 ? memory - 30 : memory + rand() * 0.3;
    return { time: new Date(t), cpu: Math.round(cpu * 10) / 10, memory: Math.round(memory * 10) / 10 };
  };
  const data: Sample[] = Array.from({ length: WINDOW }, next);

  const chart: AgChartInstance = stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'web-01 telemetry' },
      data,
      series: [
        {
          type: 'line',
          xKey: 'time',
          yKey: 'cpu',
          yName: 'CPU',
          stroke: '#4fc3f7',
          strokeWidth: 2,
          marker: { enabled: false },
          // Style segments recolour the part of the line above 80 on the y axis.
          segmentation: {
            key: 'y',
            segments: [{ start: 80, stroke: '#ff5252' }],
          },
        },
        {
          type: 'area',
          xKey: 'time',
          yKey: 'memory',
          yName: 'Memory',
          fill: '#7e57c2',
          fillOpacity: 0.25,
          stroke: '#b39ddb',
          strokeWidth: 1,
        },
      ],
      axes: {
        // nice: false keeps the axis on the data, so the newest sample sits at the right edge.
        x: { type: 'time', nice: false, label: { format: '%H:%M:%S' } },
        y: { type: 'number', min: 0, max: 100, label: { formatter: ({ value }) => `${value}%` } },
      },
      legend: { position: 'top' },
    }),
  );

  // Rolling window: each transaction removes the oldest record (by reference) and adds a new one.
  // A new sample every 50 ms; the next transaction waits for the previous one to render.
  let busy = false;
  let paused = false;
  stage.every(50, () => {
    if (busy || paused) return;
    busy = true;
    const sample = next();
    const oldest = data.shift()!;
    data.push(sample);
    void chart.applyTransaction({ remove: [oldest], add: [sample] }).finally(() => {
      busy = false;
    });
    if (!stage.preview) stage.say(`CPU ${sample.cpu}% · memory ${sample.memory}%`);
  });
  stage.toggle('Paused', { checked: false, onChange: (v) => (paused = v) });

  return stage.dispose;
}
