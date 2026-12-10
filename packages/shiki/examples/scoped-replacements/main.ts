// colorReplacements keyed by theme name: a different swap in each theme of a dual render
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `if (temperature > 30) {
  return 'hot'
} else {
  return 'fine'
}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const row = stage.pane('sr-row');
  const before = stage.pane('', row);
  const after = stage.pane('', row);
  const themes = { light: 'min-light', dark: 'min-dark' };
  stage.show(before, await codeToHtml(code, { lang: 'js', themes }));
  stage.show(after, await codeToHtml(code, {
    lang: 'js',
    themes,
    colorReplacements: {
      'min-light': { '#d32f2f': '#1a7f37' },
      'min-dark': { '#f97583': '#ffa657' },
    },
  }));
  before.dataset['label'] = 'as shipped';
  after.dataset['label'] = 'with scoped replacements';

  const set = (dark: boolean) => {
    row.classList.toggle('sr-dark', dark);
    stage.say(dark ? "min-dark: '#f97583' → '#ffa657'" : "min-light: '#d32f2f' → '#1a7f37'");
  };
  stage.toggle('Dark', { checked: false, onChange: set });
  set(false);
  stage.every(1700, (i) => set(i % 2 === 0));
  return stage.dispose;
};

export default mount;
