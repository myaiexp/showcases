// createHighlighterCoreSync with plain objects: no await anywhere, even when a language is added later
import css from 'shiki/langs/css.mjs';
import js from 'shiki/langs/javascript.mjs';
import nord from 'shiki/themes/nord.mjs';
import { createHighlighterCoreSync } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, hint: 'Edit the code: it is highlighted synchronously on every key' });
  // No await: the engine, themes and languages are all ready values.
  const shiki = stage.own(createHighlighterCoreSync({ themes: [nord], langs: [js], engine: createJavaScriptRegexEngine() }));
  let lang = 'js';
  let source = 'const a = 1\nconsole.log(a + 1)';
  const info = stage.pane('sy-info');
  const view = stage.pane('sy-view');
  const paint = () => {
    stage.show(view, shiki.codeToHtml(source, { lang, theme: 'nord' }));
    info.textContent = `loaded: ${shiki.getLoadedLanguages().join(', ')}   (using '${lang}')`;
  };
  const loadCss = () => {
    shiki.loadLanguageSync(css);
    lang = 'css';
    source = '.a {\n  color: tomato;\n}';
    area && (area.value = source);
    paint();
  };
  let area: HTMLTextAreaElement | null = null;
  if (!stage.preview) {
    area = document.createElement('textarea');
    area.className = 'sy-area';
    area.rows = 4;
    area.spellcheck = false;
    area.value = source;
    stage.root.prepend(area);
    area.addEventListener('input', () => { source = area!.value; paint(); }, { signal: stage.signal });
  }
  stage.button('loadLanguageSync(css)', { onClick: loadCss });
  stage.say('createHighlighterCoreSync needs themes, langs and an engine as ready values.');
  paint();
  stage.every(stage.preview ? 1800 : 3600, (n) => {
    if (n % 2 === 0) loadCss();
    else { lang = 'js'; source = 'const a = 1\nconsole.log(a + 1)'; if (area) area.value = source; paint(); }
  });
  return stage.dispose;
};

export default mount;
