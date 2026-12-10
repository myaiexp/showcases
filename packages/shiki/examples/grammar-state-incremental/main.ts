// each line is tokenized alone with grammarState from the previous line; getLastGrammarState(tokens) chains them
import { createHighlighter, type GrammarState, type ThemedToken } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const lines = ['/* a comment', '   that goes on', '   for three lines */', 'const s = `multi', 'line ${1 + 1} string`', 'done()'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const shiki = stage.own(await createHighlighter({ langs: ['js'], themes: ['tokyo-night'] }));
  const opts = { lang: 'js', theme: 'tokyo-night' } as const;
  const pre = document.createElement('pre');
  pre.className = 'shiki gi-pre';
  stage.pane('gi-box').append(pre);
  const scopes = stage.pane('gi-scopes');

  const row = (tokens: ThemedToken[]) => {
    const div = document.createElement('div');
    for (const t of tokens) {
      const span = document.createElement('span');
      span.textContent = t.content;
      if (t.color) span.style.color = t.color;
      div.append(span);
    }
    return div;
  };
  let state: GrammarState | undefined;
  let n = 0;
  const step = () => {
    if (n === lines.length) {
      n = 0;
      state = undefined;
      pre.replaceChildren();
    }
    const tokens = shiki.codeToTokensBase(lines[n]!, { ...opts, grammarState: state });
    pre.append(row(tokens[0] ?? []));
    // The state after this line feeds the next one.
    state = shiki.getLastGrammarState(tokens);
    scopes.textContent = `innermost scope after line ${n + 1}: ${state?.getScopes()?.[0] ?? '-'}`;
    n++;
  };
  pre.style.background = '#1a1b26';
  stage.say('Each line is a separate call; the comment and the string still stay in one colour.');
  step();
  stage.every(stage.preview ? 700 : 900, step);
  return stage.dispose;
};

export default mount;
