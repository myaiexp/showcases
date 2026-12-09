// Removing the Minimum Size: minHeight and minWidth of 0 drop the floor
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', users: 120 },
  { month: 'Feb', users: 150 },
  { month: 'Mar', users: 138 },
  { month: 'Apr', users: 190 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const [box] = stage.split(1);
  let noMin = true;
  const options = () => ({
    data,
    ...(noMin ? { minHeight: 0, minWidth: 0 } : {}),
    background: { fill: '#243557' },
    legend: { enabled: false },
    series: [{ type: 'bar' as const, xKey: 'month', yKey: 'users', yName: 'Users' }],
  });
  const setHeight = (h: number) => {
    box!.style.flex = 'none';
    box!.style.width = '100%';
    box!.style.height = `${h}px`;
    box!.style.overflow = 'visible';
  };
  setHeight(stage.height * 0.4);
  const chart = stage.own(AgCharts.create({ ...stage.options, container: box, ...options() }));
  const redraw = () => void chart.update({ ...stage.options, container: box, ...options() });
  stage.toggle('minHeight: 0, minWidth: 0', { checked: true, onChange: (on) => ((noMin = on), redraw()) });
  stage.slider('container height', { min: 80, max: stage.height, step: 10, value: stage.height * 0.4, onInput: setHeight });
  if (stage.preview) stage.every(2400, (i) => {
    noMin = i % 2 === 0;
    stage.say(noMin ? 'minHeight: 0 (chart fits)' : 'default minimum 300 (chart overflows)');
    redraw();
  });
  return stage.dispose;
}
