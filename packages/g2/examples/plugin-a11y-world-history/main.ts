// Searchable text with the a11y plugin
import { Chart } from '@antv/g2';
import { Plugin } from '@antv/g-plugin-a11y';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark', plugins: [new Plugin({ enableExtractingText: true })] }));
      const history = (await csv('world-history.csv')).filter((d) => d.end > -1500).slice(0, stage.preview ? 14 : 40);
      const left = (d: any) => d.end > -1500 && d.start > -3000;
      chart.options({
        type: 'interval',
        data: history,
        encode: { x: 'civilization', y: ['start', 'end'], color: 'region' },
        transform: [{ type: 'sortX', by: 'y' }, { type: 'sortColor', by: 'y', reducer: 'min' }],
        scale: { color: { palette: 'set2' } },
        coordinate: { transform: [{ type: 'transpose' }] },
        axis: { x: false },
        legend: stage.preview ? false : undefined,
        labels: [{ text: 'civilization', position: (d: any) => (left(d) ? 'left' : 'right'), textAlign: (d: any) => (left(d) ? 'end' : 'start'), dx: (d: any) => (left(d) ? -5 : 5), fontSize: 9 }],
        tooltip: { items: [{ name: 'start', field: 'start' }, { name: 'end', field: 'end' }] },
      });
      await chart.render();
    },
  );

export default mount;
