// Bi-directional bar chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const done = [37, 27, 37, 37, 20, 40, 25, 55];
      const todo = [9, 10, 19, 29, 2, 10, 3, 8];
      const data = done.flatMap((p, i) => [
        { department: 'Dept ' + (i >> 1), group: 'Group' + i, people: p, type: 'completed' },
        { department: 'Dept ' + (i >> 1), group: 'Group' + i, people: todo[i], type: 'uncompleted' },
      ]);
      const range = ['#7593ed', '#95e3b0', '#d58de0', '#e7c450'];
      chart.options({
        type: 'interval',
        coordinate: { transform: [{ type: 'transpose' }] },
        data,
        encode: { x: 'group', y: (d: any) => (d.type === 'completed' ? d.people : -d.people), color: 'department' },
        scale: { x: { padding: 0.5 }, color: { type: 'ordinal', range } },
        axis: { x: { title: false }, y: { labelFormatter: (d: number) => Math.abs(d), title: false } },
        style: {
          fill: (d: any) => (d.type === 'uncompleted' ? 'transparent' : undefined),
          stroke: (d: any) => (d.type === 'uncompleted' ? range[Number(d.department.slice(5))] : undefined),
          lineWidth: 2,
        },
        legend: stage.preview ? false : undefined,
        tooltip: { title: (d: any) => d.department + ' - ' + d.group, items: [(d: any) => ({ name: d.type, value: d.people })] },
      });
      await chart.render();
    },
  );

export default mount;
