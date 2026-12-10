// a grammar with \K (unsupported by the JS engine): strict throws, forgiving: true carries on
import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const grammar = {
  name: 'demo',
  scopeName: 'source.demo',
  repository: {},
  patterns: [
    { match: '(?<=price:\\s*\\K)\\d+', name: 'constant.numeric.demo' },
    { match: '\\b(price|name)\\b', name: 'keyword.demo' },
  ],
};
const theme = {
  name: 'demo-theme',
  type: 'dark' as const,
  colors: { 'editor.background': '#161b22', 'editor.foreground': '#c9d1d9' },
  settings: [
    { scope: 'keyword', settings: { foreground: '#ff7b72' } },
    { scope: 'constant.numeric', settings: { foreground: '#79c0ff' } },
  ],
};
const text = `name: widget\nprice: 42\nname: gadget\nprice: 7`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const label = stage.pane('jf-label');
  const view = stage.pane('jf-view');
  const cache = new Map<boolean, HighlighterCore>();
  let forgiving = false;
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    let html = '';
    let error = '';
    try {
      // One highlighter per mode, kept for reuse and freed with the stage.
      let shiki = cache.get(forgiving);
      if (!shiki) {
        shiki = stage.own(await createHighlighterCore({ themes: [theme], langs: [grammar], engine: createJavaScriptRegexEngine({ forgiving }) }));
        cache.set(forgiving, shiki);
      }
      html = shiki.codeToHtml(text, { lang: 'demo', theme: 'demo-theme' });
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    if (stage.disposed || mine !== ticket) return;
    label.textContent = `createJavaScriptRegexEngine({ forgiving: ${forgiving} })`;
    if (error) view.replaceChildren(Object.assign(document.createElement('pre'), { className: 'jf-error', textContent: error }));
    else stage.show(view, html);
    stage.say(error ? 'Strict mode refuses patterns it cannot convert.' : 'Forgiving mode drops what it cannot convert, so check the result.');
  };
  const t = stage.toggle('forgiving', { checked: forgiving, onChange: (v) => { forgiving = v; void paint(); } });
  void paint();
  stage.every(stage.preview ? 2200 : 2800, () => { forgiving = !forgiving; t?.set(forgiving); void paint(); });
  return stage.dispose;
};

export default mount;
