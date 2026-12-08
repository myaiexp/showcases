// data.names and data.colors setters: rename and recolour live
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['a', ...randInts(5, 10, 80, 1)], ['b', ...randInts(5, 10, 80, 2)]], type: bar() },
      legend: { show: true },
    }),
  );
  const looks: [Record<string, string>, Record<string, string>][] = [
    [{ a: 'Cats', b: 'Dogs' }, { a: '#e76f51', b: '#2a9d8f' }],
    [{ a: 'Tea', b: 'Coffee' }, { a: '#8ab17d', b: '#6f4e37' }],
    [{ a: 'a', b: 'b' }, { a: '#4a7fff', b: '#d94a4a' }],
  ];
  const apply = (i: number): void => {
    const [names, colors] = looks[i % 3]!;
    chart.data.names(names);
    chart.data.colors(colors);
    stage.say(`data.names(${JSON.stringify(names)}), data.colors(...)`);
    if (!stage.preview) stage.info(`chart.color('a') -> ${chart.color('a')}`);
  };
  stage.every(2000, (i) => apply(i + 1));
  stage.button('next look', { onClick: (() => { let k = 0; return () => apply(++k); })() });
  stage.say('chart.data.names({...}) and chart.data.colors({...})');
});
