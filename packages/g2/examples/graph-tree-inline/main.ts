// Tree from an inline object
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'tree',
        data: {
          value: {
            name: 'root',
            children: [
              { name: 'branch1', value: 100, children: [{ name: 'leaf1', value: 50 }, { name: 'leaf2', value: 30 }] },
              { name: 'branch2', value: 80, children: [{ name: 'leaf3', value: 40 }, { name: 'leaf4', value: 40 }] },
            ],
          },
        },
        style: { nodeFill: '#5cc8ff', linkStroke: '#778', labelText: (d: any) => d.data.name, labelFill: '#e8e8e8', labelFontSize: 11 },
      });
      await chart.render();
    },
  );

export default mount;
