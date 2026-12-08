// onout disabled: the focus stays where the pointer left it
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['temp', ...walk(10, 20, 5, 4)]], type: line() },
        interaction: { onout: false },
        legend: { show: false },
      }),
    );
    stage.every(1200, (i) => chart.tooltip.show({ index: (i * 3) % 10 }));
    stage.say('interaction.onout: false keeps the tooltip after the pointer leaves');
  },
  { hint: 'Hover a point and move away' },
);
