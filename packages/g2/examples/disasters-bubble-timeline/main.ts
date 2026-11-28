// A century of natural disasters: bubbles sized by deaths, one row per disaster type
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const rows = await csv('disasters.csv'); // Entity, Year, Deaths
    const data = rows.filter((d) => d.Entity !== 'All natural disasters');

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'point',
      data,
      encode: { x: 'Year', y: 'Entity', size: 'Deaths', color: 'Entity', shape: 'point' },
      // A sqrt size scale makes a bubble's area, not its radius, proportional to deaths.
      scale: { size: { type: 'sqrt', range: [0, stage.preview ? 14 : 30] }, y: { padding: 0.5 } },
      style: { stroke: '#000', lineWidth: 0.5, fillOpacity: 0.75 },
      axis: {
        x: { title: false, labelFormatter: 'd' },
        y: stage.preview ? false : { title: false },
      },
      legend: false,
      animate: { enter: { type: 'zoomIn', duration: 700 } },
      tooltip: { title: (d: any) => `${d.Entity} ${d.Year}`, items: [{ channel: 'size', name: 'Deaths', valueFormatter: ',' }] },
    });
    await chart.render();
  });

export default mount;
