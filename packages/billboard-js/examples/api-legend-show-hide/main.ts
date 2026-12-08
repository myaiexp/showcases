// legend.show / legend.hide: items of the legend come and go, the lines stay
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['a', ...walk(10, 60, 8, 1)], ['b', ...walk(10, 40, 8, 2)], ['c', ...walk(10, 20, 8, 3)]], type: line() },
      point: { show: false },
    }),
  );
  stage.every(1500, (i) => {
    if (i % 3 === 0) chart.legend.hide('b');
    else if (i % 3 === 1) chart.legend.hide(['a', 'c']);
    else chart.legend.show();
    stage.say(['chart.legend.hide("b")', 'chart.legend.hide(["a", "c"])', 'chart.legend.show()'][i % 3]!);
  });
  stage.button('hide b', { onClick: () => chart.legend.hide('b') });
  stage.button('show all', { onClick: () => chart.legend.show() });
  stage.say('chart.legend.hide("b")');
});
