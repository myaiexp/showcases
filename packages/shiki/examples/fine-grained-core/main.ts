// createHighlighterCore: languages and themes as imported modules, plus loadTheme after creation
import nord from 'shiki/themes/nord.mjs';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `import { sum } from './math.js'

export const total = sum([1, 2, 3])
console.log(total)`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const shiki = stage.own(
    await createHighlighterCore({
      themes: [nord, import('shiki/themes/material-theme-ocean.mjs')],
      langs: [import('shiki/langs/javascript.mjs'), () => import('shiki/langs/css.mjs')],
      engine: createJavaScriptRegexEngine(),
    }),
  );
  const info = stage.pane('fg-info');
  const view = stage.pane('fg-view');
  let theme = 'nord';
  const paint = () => {
    stage.show(view, shiki.codeToHtml(code, { lang: 'javascript', theme }));
    info.textContent = `themes: ${shiki.getLoadedThemes().join(', ')}\nlangs: ${shiki.getLoadedLanguages().join(', ')}`;
    stage.say(`Highlighting with '${theme}'.`);
  };
  paint();
  const order = ['nord', 'material-theme-ocean', 'vitesse-light'];
  let i = 0;
  // The third theme is loaded after creation, on first use.
  const next = async () => {
    i = (i + 1) % order.length;
    if (order[i] === 'vitesse-light') await shiki.loadTheme(import('shiki/themes/vitesse-light.mjs'));
    if (stage.disposed) return;
    theme = order[i]!;
    paint();
  };
  stage.button('Next theme', { onClick: () => void next() });
  stage.every(stage.preview ? 1500 : 2200, () => void next());
  return stage.dispose;
};

export default mount;
