// A changing value with its digit positions written out: the keys of the digits property
import 'number-flow';
import { formatToData } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [342.5, 7.25, 1984.3, 56.75, 8.5, 2031.9];
const FORMAT = { minimumFractionDigits: 1, maximumFractionDigits: 2 };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a position to highlight which digit a digits key would configure.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '46px' : '78px';

  const flow = document.createElement('number-flow');
  flow.format = FORMAT;
  flow.trend = 0;

  // The formula row: each digit with its position as a superscript.
  const formula = document.createElement('div');
  formula.className = 'formula';
  box.append(flow, formula);
  stage.root.append(box);

  const formatter = new Intl.NumberFormat(undefined, FORMAT);
  let highlight: number | null = 0;

  const drawFormula = (value: number) => {
    const data = formatToData(value, formatter);
    formula.replaceChildren();
    for (const part of [...data.integer, ...data.fraction]) {
      if (part.type === 'decimal') {
        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.textContent = part.value;
        formula.append(dot);
      } else if (part.type === 'integer' || part.type === 'fraction') {
        const chip = document.createElement('span');
        chip.className = 'chip';
        if (part.pos === highlight) chip.dataset.on = '';
        const digit = document.createElement('span');
        digit.textContent = String(part.value);
        const pos = document.createElement('sup');
        pos.textContent = String(part.pos);
        chip.append(digit, pos);
        formula.append(chip);
      }
    }
    stage.info(
      `value ${value} -> digits by pos\n` +
        [...data.integer, ...data.fraction]
          .filter((p) => p.type === 'integer' || p.type === 'fraction')
          .map((p) => `  pos ${(p as { pos: number }).pos}: ${p.value}`)
          .join('\n'),
    );
  };

  let index = 0;
  flow.update(VALUES[0]);
  drawFormula(VALUES[0]!);

  const next = () => {
    index = (index + 1) % VALUES.length;
    flow.update(VALUES[index]);
    drawFormula(VALUES[index]!);
  };
  stage.every(stage.preview ? 1800 : 2200, next);

  stage.select('Highlight position', {
    options: [3, 2, 1, 0, -1, -2].map((p) => ({ value: p, label: String(p) })),
    value: 0,
    onChange: (p) => {
      highlight = p;
      drawFormula(VALUES[index]!);
    },
  });
  stage.button('Next value', { onClick: next });

  stage.say('342.5 is 3² 4¹ 2⁰ . 5⁻¹: the superscripts are the digits keys');
  return stage.dispose;
};

export default mount;
