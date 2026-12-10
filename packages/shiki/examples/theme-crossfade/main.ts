// defaultColor: false leaves colouring to CSS, so color-mix() can blend the two themes continuously
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `import { useState } from 'react'

export function Toggle() {
  const [on, setOn] = useState(false)
  return <button onClick={() => setOn(!on)}>{on ? 'ON' : 'off'}</button>
}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const box = stage.pane('tx-box');
  // No inline colour at all: tokens carry only --shiki-light and --shiki-dark.
  stage.show(box, await codeToHtml(code, {
    lang: 'tsx',
    themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
    defaultColor: false,
  }));

  let manual = false;
  const mix = (pct: number) => {
    box.style.setProperty('--mix', `${pct}%`);
    stage.say(`color-mix(in oklab, var(--shiki-dark) ${Math.round(pct)}%, var(--shiki-light))`);
  };
  stage.slider('Dark', { min: 0, max: 100, step: 1, value: 0, format: (v) => `${v}%`, onInput: (v) => { manual = true; mix(v); } });
  let t = 0;
  stage.frame((_n, dt) => {
    if (manual) return;
    t += dt;
    mix(50 - 50 * Math.cos(t * 1.2));
  });
  return stage.dispose;
};

export default mount;
