// themes with any number of keys: one becomes the inline default, the others CSS variables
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
  const box = stage.pane('mt-box');
  stage.show(box, await codeToHtml(code, {
    lang: 'tsx',
    themes: { light: 'github-light', dark: 'github-dark', dim: 'github-dark-dimmed' },
    defaultColor: 'light',
  }));

  const keys = ['light', 'dark', 'dim'];
  const set = (key: string) => {
    box.dataset['theme'] = key;
    stage.say(`data-theme="${key}"${key === 'light' ? ' (the inline default)' : ` → var(--shiki-${key})`}`);
  };
  stage.select('data-theme', { options: keys.map((k) => ({ value: k, label: k })), onChange: set });
  set('light');
  stage.every(1500, (i) => set(keys[(i + 1) % keys.length]!));
  return stage.dispose;
};

export default mount;
