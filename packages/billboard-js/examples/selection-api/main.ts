// Selection API: select a series, unselect it, read what is selected
import bb, { bar, selection } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [['a', ...randInts(5, 10, 80, 1)], ['b', ...randInts(5, 10, 80, 2)]],
        type: bar(),
        selection: { enabled: selection() },
      },
      legend: { show: !stage.preview },
    }),
  );
  const picked = (): { id: string; index: number }[] => chart.selected() as unknown as { id: string; index: number }[];
  const read = (): void => stage.info(JSON.stringify(picked().map((d) => `${d.id}[${d.index}]`)));
  stage.button("select('a')", { onClick: () => (chart.select(['a']), read()) });
  stage.button("select('b', [1, 3])", { onClick: () => (chart.select(['b'], [1, 3]), read()) });
  stage.button('unselect()', { onClick: () => (chart.unselect(), read()) });
  stage.every(1000, (i) => {
    const step = i % 4;
    if (step === 0) chart.select(['a']);
    else if (step === 1) chart.select(['b'], [1, 3]);
    else if (step === 2) chart.unselect(['a']);
    else chart.unselect();
  });
  stage.say('chart.select() / unselect() / selected()');
});
