// Vectors: createVector() values steer a glyph toward a moving target with sub, setMag and limit
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the mouse: the @ accelerates toward it and overshoots, limited by limit().' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.ghost(t);
  const position = t.createVector(-12, 0);
  const velocity = t.createVector(0.2, 0.05);
  const trail: { x: number; y: number }[] = [];
  let maxSpeed = 0.8;
  stage.slider('Speed limit', { min: 0.2, max: 2, step: 0.1, value: maxSpeed, onInput: (v) => (maxSpeed = v) });

  t.draw(() => {
    t.background(6, 8, 16);
    const { cols, rows } = t.grid!;
    const target = t.createVector(Number.isFinite(t.mouse.x) ? t.mouse.x : 0, Number.isFinite(t.mouse.y) ? t.mouse.y : 0);

    // Vector methods chain and mutate, except copy(), which is how the target is left intact.
    const desired = target.copy().sub(position).setMag(0.25);
    velocity.add(desired).limit(maxSpeed);
    position.add(velocity);
    // Keep it on screen by bouncing at the edges.
    if (Math.abs(position.x) > cols / 2) velocity.x *= -1;
    if (Math.abs(position.y) > rows / 2) velocity.y *= -1;

    trail.push({ x: position.x, y: position.y });
    if (trail.length > 30) trail.shift();
    trail.forEach((p, i) => {
      t.char('.');
      t.charColor(40 + i * 7, 90 + i * 5, 140 + i * 3);
      t.push();
      t.translate(p.x, p.y);
      t.point();
      t.pop();
    });

    t.char('+');
    t.charColor(255, 120, 120);
    t.push();
    t.translate(target.x, target.y);
    t.point();
    t.pop();
    t.char('@');
    t.charColor(120, 255, 180);
    t.push();
    t.translate(position.x, position.y);
    t.point();
    t.pop();
    stage.say(`speed ${velocity.mag().toFixed(2)}  heading ${Math.round(velocity.heading())}°`);
  });

  return stage.dispose;
};

export default mount;
