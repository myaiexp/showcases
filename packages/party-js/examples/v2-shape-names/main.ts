// Migrating from v2: each v2 shape name next to its v3 shape object
import { confetti } from 'party-js';
import type { ParticleShape } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// v2 name, then the v3 object that replaces it.
const SHAPES: [string, ParticleShape, string][] = [
  ['square', { type: 'square' }, '{ type: "square" }'],
  ['rectangle', { type: 'square', aspectRatio: 0.6 }, '{ type: "square", aspectRatio: 0.6 }'],
  ['roundedSquare', { type: 'square', cornerRadius: 0.3 }, '{ type: "square", cornerRadius: 0.3 }'],
  ['roundedRectangle', { type: 'square', aspectRatio: 0.6, cornerRadius: 0.3 }, '{ type: "square", aspectRatio: 0.6, cornerRadius: 0.3 }'],
  ['circle', { type: 'circle' }, '{ type: "circle" }'],
  ['star', { type: 'star' }, '{ type: "star" }'],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a v2 shape name: confetti fires with the v3 object printed below.' });
  const { scene } = stage;
  scene.style.cssText += ';display:grid;grid-template-columns:repeat(3,auto);justify-content:center;align-content:center;gap:8px';
  const buttons = SHAPES.map(([name, shape, code]) => {
    const b = stage.button(stage.preview ? name.replace('rounded', 'r.') : `"${name}"`);
    b.style.fontSize = stage.preview ? '10px' : '13px';
    b.addEventListener('click', () => {
      stage.say(`shapes: [${code}]`);
      stage.own(confetti(b, { canvas: stage.canvas, count: 20, size: 18, spread: 70, shapes: [shape] }));
    });
    return b;
  });

  let i = 0;
  stage.demo(1100, () => stage.press(buttons[i++ % buttons.length]!));
  return stage.dispose;
};

export default mount;
