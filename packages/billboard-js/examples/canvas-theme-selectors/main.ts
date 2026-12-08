// Canvas theme selectors: restyle axes, grid and bars through selector overrides
import bb, { bar, canvas, grid } from 'billboard.js/canvas';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        ...grid(),
        render: { mode: canvas() },
        canvas: {
          theme: {
            selectors: {
              '.bb-axis .tick text': { fill: '#ffd166', font: '12px monospace' },
              '.bb-grid line': { stroke: '#4a5a7a', 'stroke-width': 1, 'stroke-dasharray': '3 3' },
              '.bb-bar': { stroke: '#ffffff', 'stroke-width': 1 },
              '.bb-axis path.domain': { stroke: '#ffd166' },
            },
          },
        },
        data: { columns: [['v', ...randInts(8, 20, 90, 4)]], type: bar() },
        grid: { y: { show: true }, x: { show: true } },
        legend: { show: false },
        transition: { duration: 0 },
      }),
    );
    stage.every(2200, (i) => chart.load({ columns: [['v', ...randInts(8, 20, 90, 40 + i)]] }));
    stage.say('canvas.theme.selectors: ".bb-grid line", ".bb-bar", ".bb-axis .tick text"');
  },
  { frame: true },
);
