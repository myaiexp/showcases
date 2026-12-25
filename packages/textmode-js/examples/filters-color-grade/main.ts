// Colour-grading filters: the seven colour-adjustment built-ins applied to the final image
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Each built-in takes a number that maps to its first parameter; these ranges make the effect visible.
const FILTERS = [
  { name: 'brightness', min: 0, max: 2, value: 1.6 },
  { name: 'contrast', min: 0, max: 3, value: 2.2 },
  { name: 'saturation', min: 0, max: 3, value: 2.4 },
  { name: 'hueRotate', min: 0, max: 360, value: 140 },
  { name: 'grayscale', min: 0, max: 1, value: 1 },
  { name: 'sepia', min: 0, max: 1, value: 1 },
  { name: 'invert', min: 0, max: 1, value: 1 },
] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One call per frame: t.filter(name, amount) after drawing.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let index = 0;
  let amount: number = FILTERS[0].value;
  const slider = stage.slider('Amount', { min: 0, max: 2, step: 0.05, value: amount, onInput: (v) => (amount = v) });
  const pick = (i: number): void => {
    index = i;
    const f = FILTERS[i]!;
    amount = f.value;
    slider?.input && Object.assign(slider.input, { min: String(f.min), max: String(f.max) });
    slider?.set(amount);
    stage.say(f.name === 'invert' ? "t.filter('invert')" : `t.filter('${f.name}', ${amount})`);
  };
  stage.select('Filter', { options: FILTERS.map((f, i) => ({ value: i, label: f.name })), value: 0, onChange: pick });
  pick(0);
  if (stage.preview) stage.every(1500, (i) => pick(i % FILTERS.length));

  // A colourful moving scene for the filter to work on.
  const scene = (): void => {
    t.background(12, 16, 40);
    const { cols, rows } = t.grid!;
    t.char("#");
    t.charColor(255, 210, 120);
    t.cellColor(90, 30, 60);
    t.rect(cols * 0.5, rows * 0.4);
    for (let i = 0; i < 3; i++) {
      const a = t.secs * (0.8 + i * 0.3) + i * 2.1;
      t.push();
      t.translate(Math.cos(a) * cols * 0.28, Math.sin(a) * rows * 0.3);
      t.char("@*o"[i]!);
      t.charColor([90, 255, 160][(i + 1) % 3]!, [255, 120, 200][i]!, [255, 90, 120][(i + 2) % 3]!);
      t.cellColor(10, 40 + i * 30, 90);
      t.ellipse(rows * 0.22, rows * 0.22);
      t.pop();
    }
  };

  t.draw(() => {
    scene();
    // invert takes no parameter; every other built-in takes a number.
    if (FILTERS[index]!.name === 'invert') t.filter('invert');
    else t.filter(FILTERS[index]!.name, amount);
  });

  return stage.dispose;
};

export default mount;
