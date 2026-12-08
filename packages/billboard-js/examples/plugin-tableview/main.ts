// TableView plugin: the chart's numbers as an accessible table
import bb, { bar } from 'billboard.js';
import TableView from 'billboard.js/dist/plugin/billboardjs-plugin-tableview';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const cls = `table-${Math.random().toString(36).slice(2, 8)}`;
    const chartBox = stage.pane({ grow: 1.2 });
    const tableBox = stage.pane({ grow: 1 });
    tableBox.classList.add(cls);
    tableBox.style.cssText += ';overflow:auto;font-size:11px;color:inherit';
    const cats = ['Mon', 'Tue', 'Wed', 'Thu'];
    const data = (s: number) => [['day', ...cats], ['visits', ...randInts(4, 20, 90, s)], ['orders', ...randInts(4, 5, 40, s + 1)]];
    const chart = stage.own(
      bb.generate({
        bindto: chartBox,
        data: { x: 'day', columns: data(1), type: bar() },
        axis: { x: { type: 'category' } },
        legend: { show: !stage.preview },
        plugins: [new TableView({ selector: `.${cls}`, categoryTitle: 'Day', title: 'Weekly data', updateOnToggle: true, style: false })],
      }),
    );
    stage.every(2600, (i) => chart.load({ columns: data(10 + i * 2).slice(1) }));
    stage.say('new TableView({ selector, categoryTitle, updateOnToggle })');
  },
  { direction: 'row' },
);
