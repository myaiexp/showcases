// Chart Follows Its Container: the chart resizes whenever the container does
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 12 }, (_, i) => ({ month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]!, a: 20 + ((i * 7) % 13), b: 14 + ((i * 5) % 11) }));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const [box] = stage.split(1);
  const set = (w: number, h: number) => {
    box!.style.flex = 'none';
    box!.style.width = `${w}px`;
    box!.style.height = `${h}px`;
  };
  set(stage.width, stage.height);
  stage.own(
    AgCharts.create({
      ...stage.options,
      container: box,
      title: { text: 'Resizes with its container' },
      data,
      series: [
        { type: 'line', xKey: 'month', yKey: 'a', yName: 'Alpha' },
        { type: 'line', xKey: 'month', yKey: 'b', yName: 'Beta' },
      ],
      legend: { position: 'bottom' },
    }),
  );
  stage.slider('width', { min: 0.4, max: 1, step: 0.05, value: 1, onInput: (v) => set(stage.width * v, box!.offsetHeight) });
  stage.slider('height', { min: 0.4, max: 1, step: 0.05, value: 1, onInput: (v) => set(box!.offsetWidth, stage.height * v) });
  if (stage.preview) stage.every(100, (i) => set(stage.width * (0.7 + 0.3 * Math.sin(i / 10)), stage.height * (0.75 + 0.25 * Math.cos(i / 13))));
  return stage.dispose;
}
