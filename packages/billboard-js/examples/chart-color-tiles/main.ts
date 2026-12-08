// Color tiles: dotted and striped SVG patterns as fills
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const NS = 'http://www.w3.org/2000/svg';
  const make = (draw: (g: SVGGElement) => void): SVGPatternElement => {
    const pattern = document.createElementNS(NS, 'pattern');
    pattern.setAttribute('patternUnits', 'userSpaceOnUse');
    pattern.setAttribute('width', '12');
    pattern.setAttribute('height', '12');
    const g = document.createElementNS(NS, 'g');
    g.style.fill = '#000';
    g.style.opacity = '0.35';
    draw(g);
    pattern.appendChild(g);
    return pattern;
  };
  const dots = make((g) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', '4');
    c.setAttribute('cy', '4');
    c.setAttribute('r', '3');
    g.appendChild(c);
  });
  const stripe = make((g) => {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('width', '12');
    r.setAttribute('height', '4');
    g.appendChild(r);
  });
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [['a', ...randInts(5, 20, 80, 1)], ['b', ...randInts(5, 20, 80, 2)]],
        type: bar(),
      },
      color: { pattern: ['#e76f51', '#2a9d8f'], tiles: () => [dots, stripe] as unknown as SVGPathElement[] },
      legend: { show: !stage.preview },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['a', ...randInts(5, 20, 80, 10 + i)], ['b', ...randInts(5, 20, 80, 30 + i)]] }));
  stage.say('color.tiles: SVG <pattern> fills over the colour pattern');
});
