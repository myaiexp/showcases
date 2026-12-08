// Canvas treemap: tiles sized by value on one canvas
import bb, { canvas, treemap } from 'billboard.js/canvas';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const names = ['src', 'assets', 'tests', 'docs', 'vendor', 'build', 'config', 'scripts', 'logs'];
    const cols = (s: number): [string, number][] => randInts(names.length, 20, 400, s).map((v, i) => [names[i]!, v]);
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        render: { mode: canvas() },
        data: { columns: cols(2), type: treemap() },
        treemap: { tile: 'squarify', label: { threshold: 0.03 } },
        canvas: { theme: { selectors: { '.bb-chart-treemaps rect': { stroke: '#12151c', 'stroke-width': 2 } } } },
        legend: { show: false },
        transition: { duration: 0 },
      }),
    );
    stage.every(2400, (i) => chart.load({ columns: cols(10 + i) }));
    stage.say("treemap() on canvas, treemap.tile: 'squarify'");
  },
  { frame: true },
);
