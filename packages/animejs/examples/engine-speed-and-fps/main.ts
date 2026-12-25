// engine.speed and engine.fps sliders acting on every animation in a particle field at once
import { engine, type JSAnimation } from 'animejs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { addParticle, buildField } from '../../shared/particles.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const field = buildField();
  el.append(field);
  const anims: JSAnimation[] = [];
  const count = preview ? 30 : 90;
  for (let i = 0; i < count; i++) anims.push(addParticle(field).anim);

  // Preview cards share one engine with the page, so only the full view changes it.
  if (preview) return () => anims.forEach((a) => a.revert());

  const saved = { speed: engine.speed, fps: engine.fps };
  const panel = document.createElement('div');
  panel.className = 'panel';
  slider(panel, 'engine.speed', { min: 0.1, max: 2, step: 0.01, value: 1, format: String }, (v) => (engine.speed = v));
  slider(panel, 'engine.fps', { min: 1, max: 240, step: 1, value: saved.fps, format: String }, (v) => (engine.fps = v));
  el.append(panel);

  return () => {
    engine.speed = saved.speed;
    engine.fps = saved.fps;
    anims.forEach((a) => a.revert());
  };
};

export default mount;
