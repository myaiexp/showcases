// Resize: the chart follows its container as the width slider moves
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['load', ...walk(14, 50, 10, 5)]], type: areaSpline() },
      resize: { auto: true, timer: false },
      onresize() {
        stage.log('onresize');
      },
      onresized() {
        stage.log(`onresized ${Math.round(stage.root.clientWidth)}px wide`);
      },
      legend: { show: false },
    }),
  );
  const setWidth = (pct: number): void => {
    stage.root.style.width = `${pct}%`;
    stage.say(`container width ${pct}%, resize.auto: true`);
  };
  stage.slider('width %', { min: 30, max: 100, step: 5, value: 100, onInput: setWidth });
  if (stage.preview) stage.every(1800, (i) => setWidth([100, 60, 80, 45][i % 4]!));
  stage.say('resize.auto: true: the chart follows its container');
});
