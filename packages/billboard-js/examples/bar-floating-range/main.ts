// A bar value as [start, end] draws a floating bar
import bb, { bar } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: [
          ['temperature', [-5, 3], [-2, 6], [2, 12], [6, 18], [11, 23], [15, 26]],
        ],
      },
      axis: { x: { type: 'category', categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => {
    const shift = (i % 3) * 3;
    chart.load({ columns: [['temperature', ...[[-5, 3], [-2, 6], [2, 12], [6, 18], [11, 23], [15, 26]].map(([a, b]) => [a! + shift, b! + shift])]] });
  });
  stage.say(stage.preview ? "columns: ['t', [-5, 3], [-2, 6], …]" : 'Each value is a [start, end] pair, so every bar floats between its low and its high.');
});
