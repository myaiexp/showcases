// Pointer events over the bars: element:pointerover and element:pointerout name the bar entered and left, and element:pointermove fires as the pointer trave...
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { createLog } from '../../shared/core-log.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 12);
      const log = createLog(stage, 6);
      chart.options({
        type: 'interval',
        data: letters,
        encode: { x: 'letter', y: 'frequency', color: 'letter' },
        axis: { y: { labelFormatter: '.0%' } },
        legend: false,
      });
      chart.on('element:pointerover', (e: any) => log.add(`pointerover ${e.data.data.letter}`));
      chart.on('element:pointerout', (e: any) => log.add(`pointerout  ${e.data.data.letter}`));
      await chart.render();
      if (stage.preview) {
        stage.every(700, (i) => {
          const d = letters[i % letters.length];
          chart.emit(i % 2 ? 'element:pointerout' : 'element:pointerover', { data: { data: d } });
        });
      }
    },
  );

export default mount;
