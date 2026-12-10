// GrammarState.getScopes() lists the scope stack left behind by the code it came from
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const cases = [
  { lang: 'ts', code: 'let a:' },
  { lang: 'html', code: '<a href="' },
  { lang: 'js', code: '/* todo' },
  { lang: 'css', code: '.btn {' },
] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const shiki = stage.own(await createHighlighter({ langs: ['ts', 'html', 'js', 'css'], themes: ['nord'] }));
  const code = stage.pane('gs-code');
  const list = stage.pane('gs-list');
  let i = 0;
  const paint = (k: number) => {
    i = (k + cases.length) % cases.length;
    const { lang, code: src } = cases[i]!;
    stage.show(code, shiki.codeToHtml(src, { lang, theme: 'nord' }));
    const state = shiki.getLastGrammarState(src, { lang, theme: 'nord' });
    list.replaceChildren(
      ...(state.getScopes() ?? []).map((s) => {
        const li = document.createElement('div');
        li.textContent = s;
        return li;
      }),
    );
    stage.say(`Innermost scope first. state.lang is '${state.lang}', state.theme is '${state.theme}'.`);
  };
  stage.button('Next', { onClick: () => paint(i + 1) });
  paint(0);
  stage.every(stage.preview ? 1500 : 2400, () => paint(i + 1));
  return stage.dispose;
};

export default mount;
