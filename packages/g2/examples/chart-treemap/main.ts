// Treemap
import { Chart } from '@antv/g2';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'treemap',
        data: await csv('flare.csv'), // name (dotted path), size
        layout: { path: (d: any) => d.name.replace(/\./g, '/'), tile: 'treemapBinary', paddingInner: 1 },
        encode: { value: 'size', color: (d: any) => d.parent?.data.name.split('.')[1] || 'root' },
        style: {
          labelText: (d: any) => d.data.name.split('.').pop().split(/(?=[A-Z][a-z])/g)[0],
          labelFill: '#fff',
          labelFontSize: stage.preview ? 8 : 11,
          labelPosition: 'top-left',
          labelDx: 3,
          labelDy: 3,
          fillOpacity: 0.8,
        },
        legend: false,
        tooltip: { title: (d: any) => d.path?.join?.('.') || d.data.name, items: [{ field: 'value', name: 'Size' }] },
      });
      await chart.render();
    },
  );

export default mount;
