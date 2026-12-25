// engine.precision slider with a live readout of the rounded transform string on one particle
import { engine, type JSAnimation } from 'animejs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { addParticle, buildField } from '../../shared/particles.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  if (preview) el.classList.add('is-preview');
  const field = buildField();
  el.append(field);
  const anims: JSAnimation[] = [];
  let sample: HTMLElement | undefined;
  for (let i = 0; i < (preview ? 25 : 80); i++) {
    const p = addParticle(field, preview ? 0.6 : 1);
    anims.push(p.anim);
    sample ??= p.el;
  }

  const readout = document.createElement('pre');
  readout.className = 'readout';
  // transform on the first particle, sampled a few times per second
  const timer = window.setInterval(() => {
    readout.textContent = `precision ${engine.precision}\n${sample?.style.transform ?? ''}`;
  }, 120);
  el.append(readout);

  if (preview) {
    return () => {
      window.clearInterval(timer);
      anims.forEach((a) => a.revert());
    };
  }

  const saved = engine.precision;
  const panel = document.createElement('div');
  panel.className = 'panel';
  slider(panel, 'engine.precision', { min: 0, max: 5, step: 1, value: saved }, (v) => (engine.precision = v));
  el.append(panel);

  return () => {
    window.clearInterval(timer);
    engine.precision = saved;
    anims.forEach((a) => a.revert());
  };
};

export default mount;
