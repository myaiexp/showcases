// A schedule whose bars grow in at the time they start and take as long as the task does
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
          { name: 'event planning', startTime: 1, endTime: 4 },
          { name: 'layout logistics', startTime: 3, endTime: 13 },
          { name: 'select vendors', startTime: 5, endTime: 8 },
          { name: 'hire venue', startTime: 9, endTime: 13 },
          { name: 'hire caterer', startTime: 10, endTime: 14 },
          { name: 'hire event decorators', startTime: 12, endTime: 17 },
          { name: 'rehearsal', startTime: 14, endTime: 16 },
          { name: 'event celebration', startTime: 17, endTime: 18 },
        ],
        encode: {
          x: 'name',
          y: ['endTime', 'startTime'],
          color: 'name',
          enterDuration: (d: any) => (d.endTime - d.startTime) * 150,
          enterDelay: (d: any) => d.startTime * 100,
        },
        coordinate: { transform: [{ type: 'transpose' }] },
        legend: false,
        axis: { x: { label: !stage.preview } },
      });
      await chart.render();
    },
  );

export default mount;
