// createBundledHighlighter + createSingletonShorthands: own lazy lang/theme maps, own async codeToHtml
import { createBundledHighlighter, createSingletonShorthands } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  { lang: 'typescript', theme: 'dark-plus', code: 'const n: number = 42' },
  { lang: 'css', theme: 'light-plus', code: 'a:hover { color: teal }' },
  { lang: 'typescript', theme: 'light-plus', code: 'type Id = string | number' },
  { lang: 'css', theme: 'dark-plus', code: '.box { margin: 0 auto }' },
] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  // Only these names exist for this bundle; each import runs on first use.
  const makeHighlighter = createBundledHighlighter({
    langs: {
      typescript: () => import('shiki/langs/typescript.mjs'),
      css: () => import('shiki/langs/css.mjs'),
    },
    themes: {
      'dark-plus': () => import('shiki/themes/dark-plus.mjs'),
      'light-plus': () => import('shiki/themes/light-plus.mjs'),
    },
    engine: () => createJavaScriptRegexEngine(),
  });
  const { codeToHtml, getSingletonHighlighter } = createSingletonShorthands(makeHighlighter);
  // This singleton belongs to this example alone, so it is ours to free.
  const shiki = stage.own(await getSingletonHighlighter());

  const info = stage.pane('cb-info');
  const view = stage.pane('cb-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const s = samples[i]!;
    const html = await codeToHtml(s.code, { lang: s.lang, theme: s.theme });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    info.textContent = `codeToHtml(…, { lang: '${s.lang}', theme: '${s.theme}' })\nloaded so far: ${shiki.getLoadedLanguages().filter((l) => l === 'typescript' || l === 'css').join(', ') || '-'} | ${shiki.getLoadedThemes().join(', ') || '-'}`;
  };
  stage.button('Next', { onClick: () => void paint(i + 1) });
  stage.say('Names outside the maps fail to type-check, and nothing is fetched until it is named.');
  void paint(0);
  stage.every(stage.preview ? 1500 : 2300, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
