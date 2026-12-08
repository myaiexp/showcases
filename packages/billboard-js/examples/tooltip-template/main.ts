// Tooltip template: loop block with {=NAME}, {=VALUE} and an extra {=NOTE} from contents.text
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['gold', ...randInts(5, 5, 30, 1)],
          ['silver', ...randInts(5, 5, 30, 2)],
        ],
        type: bar(),
      },
      tooltip: {
        contents: {
          text: { NOTE: ['first place', 'runner up'] },
          template:
            '<ul class={=CLASS_TOOLTIP} style="list-style:none;margin:0;padding:6px 10px">{{' +
            '<li class="{=CLASS_TOOLTIP_NAME}"><b style=color:{=COLOR}>{=NAME}</b> {=VALUE} <i>{=NOTE}</i></li>' +
            '}}</ul>',
        },
      },
      legend: { show: false },
    }),
  );
  stage.every(1100, (i) => chart.tooltip.show({ index: i % 5 }));
  stage.say('tooltip.contents.template with {{ }} rows and contents.text');
});
