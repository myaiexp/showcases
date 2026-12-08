// X extent: the subchart brush may only cover indexes 20 to 60
import bb, { line, subchart } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['wave', ...walk(80, 50, 10, 11)]], type: line() },
      axis: { x: { extent: [20, 60] }, y: { tick: { count: 4, format: (v: number) => String(Math.round(v)) } } },
      subchart: { show: subchart(), size: { height: 30 }, init: { range: [25, 45] } },
      legend: { show: false },
      point: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['wave', ...walk(80, 50, 10, 60 + i)]] }));
  stage.say('axis.x.extent [20, 60] limits the subchart brush');
});
