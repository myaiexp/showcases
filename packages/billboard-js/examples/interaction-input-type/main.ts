// Input types: mouse input off, touch input on
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['v', ...randInts(7, 10, 90, 2)]], type: bar() },
        interaction: { inputType: { mouse: true, touch: { preventDefault: true } } },
        legend: { show: false },
      }),
    );
    stage.every(2400, (i) => chart.load({ columns: [['v', ...randInts(7, 10, 90, 20 + i)]] }));
    stage.toggle('mouse', {
      checked: true,
      onChange: (on) => {
        chart.config('interaction.inputType.mouse', on, true);
        stage.say(`interaction.inputType.mouse: ${on}`);
      },
    });
    stage.say('interaction.inputType: { mouse: true, touch: { preventDefault: true } }');
  },
  { hint: 'Switch the mouse off and hover: the chart stops reacting' },
);
