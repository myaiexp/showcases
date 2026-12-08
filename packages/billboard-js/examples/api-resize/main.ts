// resize(): step through three sizes
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sizes = stage.preview ? [{ width: 260, height: 160 }, { width: 160, height: 120 }, { width: 220, height: 90 }] : [{ width: 700, height: 340 }, { width: 420, height: 260 }, { width: 560, height: 180 }];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['v', ...randInts(6, 10, 90, 1)]], type: bar() },
      size: sizes[0]!,
      legend: { show: false },
    }),
  );
  const go = (i: number): void => {
    const s = sizes[i % 3]!;
    chart.resize(s);
    stage.say(`chart.resize({ width: ${s.width}, height: ${s.height} })`);
  };
  stage.every(1800, (i) => go(i + 1));
  stage.button('next size', { onClick: (() => { let k = 0; return () => go(++k); })() });
  stage.say('chart.resize({ width, height })');
});
