// utils.roundPad(): fixed decimal length for a tweened number, plus fixed samples
import { animate, utils } from 'animejs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const lcd = document.createElement('pre');
  lcd.className = 'lcd';
  lcd.textContent = '0';
  const label = document.createElement('div');
  label.className = 'label';
  el.append(label, lcd);
  const table = document.createElement('pre');
  table.className = 'table';
  if (!preview) el.append(table);

  let decimals = 3;
  let anim: ReturnType<typeof animate> | null = null;
  const build = (): void => {
    anim?.revert();
    label.textContent = `modifier: utils.roundPad(${decimals})`;
    anim = animate(lcd, {
      innerHTML: [0, 8.1],
      modifier: utils.roundPad(decimals),
      duration: 5000,
      ease: 'linear',
      loop: true,
      alternate: true,
    });
    const pad = utils.roundPad(decimals);
    const snapPad = utils.snap(50).roundPad(2);
    table.textContent = [90.12345, 120, 15.9].map((n) => `roundPad(${n}, ${decimals}) -> '${pad(n)}'`).join('\n')
      + `\nsnap(50).roundPad(2)(123.456) -> '${snapPad(123.456)}'`;
  };
  build();

  if (!preview) {
    const panel = document.createElement('div');
    panel.className = 'panel';
    slider(panel, 'decimalLength', { min: 0, max: 6, step: 1, value: decimals }, (v) => {
      decimals = v;
      build();
    });
    el.append(panel);
  }

  return () => {
    anim?.revert();
  };
};

export default mount;
