// Interaction switch: with interaction.enabled false the chart ignores the pointer
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['a', ...walk(10, 50, 10, 1)], ['b', ...walk(10, 35, 10, 2)]], type: line() },
        interaction: { enabled: false },
        legend: { show: !stage.preview },
      }),
    );
    stage.every(2400, (i) => chart.load({ columns: [['a', ...walk(10, 50, 10, 10 + i)]] }));
    stage.toggle('interaction.enabled', {
      checked: false,
      onChange: (on) => {
        chart.config('interaction.enabled', on, true);
        stage.say(`interaction.enabled: ${on}`);
      },
    });
    stage.say('interaction.enabled: false: no tooltip, no hover');
  },
  { hint: 'Hover the chart, then switch interaction on' },
);
