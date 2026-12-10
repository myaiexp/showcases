// grammarContextCode: a temporary grammar state is built from a context snippet, no state object needed
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const text = 'Array<string> | null';
const contexts = ['', 'let a:', 'let a =', 'function f(x:', 'type T ='];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const label = stage.pane('gc-label');
  const view = stage.pane('gc-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + contexts.length) % contexts.length;
    const mine = ++ticket;
    const html = await codeToHtml(text, { lang: 'ts', theme: 'one-dark-pro', grammarContextCode: contexts[i] || undefined });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    label.textContent = contexts[i] ? `grammarContextCode: '${contexts[i]}'` : 'no context';
    stage.say('Only the context changes; the highlighted text never includes it.');
  };
  stage.select('Context', { options: contexts.map((c, n) => ({ value: n, label: c || '(none)' })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1400 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
