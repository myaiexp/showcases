// Brighten: selected donut slices get lighter, or stay the same when brighten is false
import bb, { donut, selection } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          columns: [['north', 30], ['south', 45], ['east', 25], ['west', 18]],
          type: donut(),
          selection: { enabled: selection(), multiple: false },
        },
        interaction: { brighten: true },
        legend: { show: false },
      }),
    );
    const ids = ['north', 'south', 'east', 'west'];
    stage.every(1100, (i) => chart.select([ids[i % 4]!], [0], true));
    stage.toggle('brighten', {
      checked: true,
      onChange: (on) => {
        chart.config('interaction.brighten', on, true);
        stage.say(`interaction.brighten: ${on}`);
      },
    });
    stage.say('interaction.brighten: true on the selected slice');
  },
  { hint: 'Click a slice to select it' },
);
