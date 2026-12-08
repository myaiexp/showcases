// Chart background: a colour, or an inline SVG image through a data URL
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

const NS = 'http://www.w3.org/2000/svg';

export default bbExample(import.meta.url, (stage) => {
  const stripes =
    `<svg xmlns="${NS}" width="40" height="40"><rect width="40" height="40" fill="#1b2a41"/>` +
    `<path d="M0 40L40 0" stroke="#27405f" stroke-width="8"/></svg>`;
  const image = `data:image/svg+xml;utf8,${encodeURIComponent(stripes)}`;
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['sales', ...randInts(7, 20, 90, 2)]], type: bar() },
      background: { color: '#1b2a41' },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['sales', ...randInts(7, 20, 90, 30 + i)]] }));
  stage.say('background.color: "#1b2a41"');
  // The image variant is generated on request, so the card stays a plain colour.
  stage.button('image background', {
    onClick: () => {
      chart.config('background', { imgUrl: image }, true);
      stage.say('background.imgUrl: a data:image/svg+xml URL');
    },
  });
});
