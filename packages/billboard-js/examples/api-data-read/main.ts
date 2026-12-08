// Data getters: the chart can be asked what it holds
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [['a', ...randInts(5, 10, 80, 1)], ['b', ...randInts(5, 10, 80, 2)]],
        names: { a: 'Series A', b: 'Series B' },
        type: bar(),
      },
      legend: { show: !stage.preview },
    }),
  );
  const show = (what: string, v: unknown): void => stage.info(`${what}\n${JSON.stringify(v)}`);
  stage.button('data.values("a")', { onClick: () => show('chart.data.values("a")', chart.data.values('a')) });
  stage.button('data.names()', { onClick: () => show('chart.data.names()', chart.data.names()) });
  stage.button('data.colors()', { onClick: () => show('chart.data.colors()', chart.data.colors()) });
  stage.button('data.shown()', { onClick: () => show('chart.data.shown()', chart.data.shown().map((d) => d.id)) });
  stage.button('data.max() / min()', { onClick: () => show('chart.data.max() / min()', [chart.data.max(), chart.data.min()]) });
  stage.every(2400, (i) => chart.load({ columns: [['a', ...randInts(5, 10, 80, 30 + i)]] }));
  stage.say('chart.data.values(), names(), colors(), shown(), max(), min()');
});
