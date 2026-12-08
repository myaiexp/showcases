// Fit padding: mode 'fit' against the default padding
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['load', ...walk(12, 50, 12, 8)]], type: areaSpline() },
      padding: { mode: 'fit', top: 8, right: 8, bottom: 8, left: 8 },
      legend: { show: false },
    }),
  );
  const set = (fit: boolean): void => {
    chart.config('padding.mode', fit ? 'fit' : undefined, true);
    stage.say(fit ? "padding.mode: 'fit'" : 'padding.mode: undefined (default)');
  };
  stage.toggle('fit', { checked: true, onChange: set });
  if (stage.preview) stage.every(2200, (i) => set(i % 2 === 1 ? false : true));
  else stage.say("padding.mode: 'fit'");
});
