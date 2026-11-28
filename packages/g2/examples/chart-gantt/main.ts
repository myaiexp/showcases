// Gantt chart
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
        type: 'interval',
        data: [
          { name: 'Event Planning', startTime: 1, endTime: 4 },
          { name: 'Venue Logistics Planning', startTime: 3, endTime: 13 },
          { name: 'Select Vendors', startTime: 5, endTime: 8 },
          { name: 'Venue Rental', startTime: 9, endTime: 13 },
          { name: 'Book Catering Service', startTime: 10, endTime: 14 },
          { name: 'Hire Event Decoration Team', startTime: 12, endTime: 17 },
          { name: 'Rehearsal', startTime: 14, endTime: 16 },
          { name: 'Event Celebration', startTime: 17, endTime: 18 },
        ],
        encode: { x: 'name', y: 'startTime', y1: 'endTime', color: 'name' },
        coordinate: { transform: [{ type: 'transpose' }] },
        axis: { x: { title: false }, y: { title: 'Time (days)' } },
        legend: false,
        interaction: { elementHighlight: { background: true } },
      });
      await chart.render();
    },
  );

export default mount;
