// data.onshown / data.onhidden: told which series changed visibility
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: [
          ['alpha', ...randInts(7, 40, 100, 1)],
          ['beta', ...randInts(7, 20, 80, 2)],
        ],
        onshown: (ids: string[]) => {
          stage.say('onshown: ' + ids.join(', '));
          stage.log('shown  ' + ids.join(', '));
        },
        onhidden: (ids: string[]) => {
          stage.say('onhidden: ' + ids.join(', '));
          stage.log('hidden ' + ids.join(', '));
        },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(1500, () => chart.toggle('beta'));
  stage.say(stage.preview ? 'onshown / onhidden' : 'beta is toggled every 1.5 s (click its legend item to do it yourself); the callbacks report the ids.');
});
