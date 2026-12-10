// defaultColor: 'light-dark()' lets the browser choose each colour from color-scheme
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const code = `import { useState } from 'react'

export function Toggle() {
  const [on, setOn] = useState(false)
  return <button onClick={() => setOn(!on)}>{on ? 'ON' : 'off'}</button>
}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const box = stage.pane();
  const html = await codeToHtml(code, {
    lang: 'tsx',
    themes: { light: 'catppuccin-latte', dark: 'catppuccin-mocha' },
    defaultColor: 'light-dark()',
  });
  stage.show(box, html);
  const sample = box.querySelector('span.line span')?.getAttribute('style') ?? '';

  const set = (scheme: 'light' | 'dark') => {
    box.style.colorScheme = scheme;
    stage.say(`color-scheme: ${scheme}   ·   first token: style="${sample.split(';')[0]}"`);
  };
  stage.select('color-scheme', { options: [{ value: 'light', label: 'light' }, { value: 'dark', label: 'dark' }], onChange: set });
  set('light');
  stage.every(1600, (i) => set(i % 2 ? 'light' : 'dark'));
  return stage.dispose;
};

export default mount;
