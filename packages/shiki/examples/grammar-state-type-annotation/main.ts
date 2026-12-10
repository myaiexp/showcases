// getLastGrammarState('let a:') then grammarState: start highlighting inside a type annotation
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const types = ['Pick<MyObject, string>[]', 'Record<string, Map<number, Date>>', '(a: number) => Promise<void>', 'readonly [x: string, y?: number]'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const shiki = stage.own(await createHighlighter({ langs: ['ts'], themes: ['github-dark'] }));
  const plain = stage.pane('ga-plain');
  const stated = stage.pane('ga-stated');
  const tag1 = document.createElement('div');
  const tag2 = document.createElement('div');
  tag1.className = tag2.className = 'ga-tag';
  tag1.textContent = 'no grammar state: read as an expression';
  tag2.textContent = "grammarState from 'let a:': read as a type";
  plain.prepend(tag1);
  stated.prepend(tag2);
  const out1 = document.createElement('div');
  const out2 = document.createElement('div');
  plain.append(out1);
  stated.append(out2);

  // One state object, reused for every snippet.
  const state = shiki.getLastGrammarState('let a:', { lang: 'ts', theme: 'github-dark' });
  let i = 0;
  const paint = (k: number) => {
    i = (k + types.length) % types.length;
    stage.show(out1, shiki.codeToHtml(types[i]!, { lang: 'ts', theme: 'github-dark' }));
    stage.show(out2, shiki.codeToHtml(types[i]!, { lang: 'ts', theme: 'github-dark', grammarState: state }));
  };
  stage.button('Next type', { onClick: () => paint(i + 1) });
  paint(0);
  stage.say('The same text, highlighted twice. Only the starting state differs.');
  stage.every(stage.preview ? 1700 : 2400, () => paint(i + 1));
  return stage.dispose;
};

export default mount;
