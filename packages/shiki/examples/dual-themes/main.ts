// themes: { light, dark } writes both colours into every token; a class decides which one shows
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
  const box = stage.pane();
  stage.show(box, await codeToHtml(code, { lang: 'tsx', themes: { light: 'min-light', dark: 'nord' } }));

  const set = (dark: boolean) => {
    box.classList.toggle('dt-dark', dark);
    stage.say(dark ? 'html.dark → var(--shiki-dark) wins' : 'default: the light colours, written inline');
  };
  stage.toggle('Dark', { checked: false, onChange: set });
  set(false);
  stage.every(1600, (i) => set(i % 2 === 0));
  return stage.dispose;
};

export default mount;
