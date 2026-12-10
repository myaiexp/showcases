// target: 'ES2018' | 'ES2024' | 'auto' decides which regex flags the engine may use
import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// The class intersection [[:alpha:]&&[^aeiou]] needs the `v` flag (ES2024).
const grammar = {
  name: 'cons',
  scopeName: 'source.cons',
  repository: {},
  patterns: [{ match: '[[:alpha:]&&[^aeiou\\s]]+', name: 'keyword.cons' }],
};
const theme = {
  name: 'cons-theme',
  type: 'dark' as const,
  colors: { 'editor.background': '#161b22', 'editor.foreground': '#8b949e' },
  settings: [{ scope: 'keyword', settings: { foreground: '#ffa657' } }],
};
const text = 'only consonants light up';
const targets = ['ES2018', 'ES2024', 'auto'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const label = stage.pane('jt-label');
  const view = stage.pane('jt-view');
  const cache = new Map<string, HighlighterCore>();
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + targets.length) % targets.length;
    const mine = ++ticket;
    const target = targets[i]!;
    let html = '';
    let error = '';
    try {
      let shiki = cache.get(target);
      if (!shiki) {
        shiki = stage.own(await createHighlighterCore({ themes: [theme], langs: [grammar], engine: createJavaScriptRegexEngine({ target }) }));
        cache.set(target, shiki);
      }
      html = shiki.codeToHtml(text, { lang: 'cons', theme: 'cons-theme' });
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    if (stage.disposed || mine !== ticket) return;
    label.textContent = `createJavaScriptRegexEngine({ target: '${target}' })`;
    if (error) view.replaceChildren(Object.assign(document.createElement('pre'), { className: 'jt-error', textContent: error }));
    else stage.show(view, html);
    stage.say(error ? 'The target does not allow the v flag this pattern needs.' : 'The pattern compiled and the consonants are marked.');
  };
  stage.select('target', { options: targets.map((t, n) => ({ value: n, label: t })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1800 : 2600, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
