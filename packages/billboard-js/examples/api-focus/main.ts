// focus / defocus / revert: one series in the spotlight at a time
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const ids = ['north', 'south', 'east'];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: ids.map((id, i) => [id, ...walk(10, 60 - i * 15, 8, 1 + i)]), type: areaSpline() },
      legend: { show: !stage.preview },
      point: { show: false },
    }),
  );
  stage.every(1400, (i) => {
    if (i % 4 === 3) {
      chart.revert();
      stage.say('chart.revert()');
    } else {
      chart.focus(ids[i % 4]);
      stage.say(`chart.focus('${ids[i % 4]}')`);
    }
  });
  stage.button('defocus north', { onClick: () => chart.defocus('north') });
  stage.button('revert', { onClick: () => chart.revert() });
  stage.say("chart.focus('north')");
});
