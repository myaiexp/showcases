// Tree layout
import { Chart } from '@antv/g2';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const flare = await json<{ name: string; children: { name: string; children?: { name: string }[] }[] }>('flare.json');
      chart.options({
        type: 'tree',
        data: { value: stage.preview ? flare.children[0]?.children?.[0] : flare.children[0] },
        layout: { sortBy: (a: any, b: any) => a.value - b.value },
        coordinate: { transform: [{ type: 'transpose' }] },
        style: {
          nodeFill: (d: any) => (d.height === 0 ? '#5cc8ff' : '#e8e8e8'),
          linkStroke: '#778',
          labelText: (d: any) => d.data.name || '-',
          labelFill: '#e8e8e8',
          labelFontSize: (d: any) => (d.height === 0 ? 7 : 11),
          labelTextAlign: (d: any) => (d.height === 0 ? 'start' : 'end'),
          labelPosition: (d: any) => (d.height !== 0 ? 'left' : 'right'),
          labelDx: (d: any) => (d.height === 0 ? 5 : -5),
        },
      });
      await chart.render();
    },
  );

export default mount;
