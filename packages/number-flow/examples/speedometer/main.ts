// A speedometer: an SVG needle sweeps while a unit-formatted flow reads out km/h or mph
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const MAX_KMH = 240;
const SVG = 'http://www.w3.org/2000/svg';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The car accelerates and brakes by itself. Switch the unit to see the suffix morph.' });
  const gauge = document.createElement('div');
  gauge.className = 'gauge';
  gauge.style.fontSize = stage.preview ? '12px' : '22px';
  stage.root.append(gauge);

  // A 240° dial: arc, ticks, and a needle the example rotates.
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '-100 -100 200 160');
  const arc = document.createElementNS(SVG, 'path');
  arc.setAttribute('d', 'M -77 45 A 90 90 0 1 1 77 45');
  arc.setAttribute('class', 'arc');
  svg.append(arc);
  for (let i = 0; i <= 12; i++) {
    const a = ((-120 + i * 20) * Math.PI) / 180;
    const tick = document.createElementNS(SVG, 'line');
    tick.setAttribute('x1', String(Math.sin(a) * 78));
    tick.setAttribute('y1', String(-Math.cos(a) * 78));
    tick.setAttribute('x2', String(Math.sin(a) * (i % 2 ? 72 : 66)));
    tick.setAttribute('y2', String(-Math.cos(a) * (i % 2 ? 72 : 66)));
    tick.setAttribute('class', 'tick');
    svg.append(tick);
  }
  const needle = document.createElementNS(SVG, 'line');
  needle.setAttribute('x1', '0');
  needle.setAttribute('y1', '10');
  needle.setAttribute('x2', '0');
  needle.setAttribute('y2', '-70');
  needle.setAttribute('class', 'needle');
  svg.append(needle);

  const speed = document.createElement('number-flow');
  speed.className = 'speed';
  speed.format = { style: 'unit', unit: 'kilometer-per-hour', maximumFractionDigits: 0 };
  // Match the needle: both move over the same 900 ms.
  speed.transformTiming = { duration: 900, easing: 'ease-out' };
  gauge.append(svg, speed);

  let kmh = 0;
  let unit: 'kilometer-per-hour' | 'mile-per-hour' = 'kilometer-per-hour';
  const show = () => {
    needle.style.transform = `rotate(${-120 + (kmh / MAX_KMH) * 240}deg)`;
    speed.update(unit === 'kilometer-per-hour' ? kmh : kmh * 0.621371);
  };
  show();

  let target = 120;
  stage.every(1000, (i) => {
    if (i % 5 === 0) target = Math.round(20 + Math.random() * 200);
    kmh = Math.round(kmh + (target - kmh) * 0.45);
    show();
  });
  stage.select('Unit', {
    options: [
      { value: 'kilometer-per-hour' as const, label: 'km/h' },
      { value: 'mile-per-hour' as const, label: 'mph' },
    ],
    value: unit,
    onChange: (u) => {
      unit = u;
      // A new format object: number-flow builds a new Intl.NumberFormat when the object changes.
      speed.format = { style: 'unit', unit, maximumFractionDigits: 0 };
      show();
    },
  });
  stage.say('style: unit, unit: kilometer-per-hour');

  return stage.dispose;
};

export default mount;
