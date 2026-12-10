// themes: { light, dark } with defaultColor: false; the page switches modes with CSS variables only
import { codeToHtml } from 'shiki';
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const n = { a: [1, [2, (3 + (4))]] }
type D = Array<Map<string, Set<T>>>`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('cd-view');
  let dark = true;
  // Highlighted once; the toggle only changes a class, never calls Shiki again.
  void codeToHtml(code, {
    lang: 'ts',
    themes: { light: 'light-plus', dark: 'dark-plus' },
    defaultColor: false,
    transformers: [transformerColorizedBrackets()],
  }).then((html) => {
    if (stage.disposed) return;
    stage.show(view, html);
    view.classList.add('cd-dark');
  });
  const apply = () => {
    view.classList.toggle('cd-dark', dark);
    view.classList.toggle('cd-light', !dark);
    stage.say(`Reading --shiki-${dark ? 'dark' : 'light'} on every token: ${dark ? 'dark-plus' : 'light-plus'} bracket colours.`);
  };
  const t = stage.toggle('Dark', { checked: dark, onChange: (v) => { dark = v; apply(); } });
  apply();
  stage.every(stage.preview ? 1500 : 2200, () => { dark = !dark; t?.set(dark); apply(); });
  return stage.dispose;
};

export default mount;
