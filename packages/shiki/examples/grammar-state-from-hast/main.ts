// getLastGrammarState(root) reads the state stored on a codeToHast result: chunk 2 continues inside chunk 1's string
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const chunk1 = 'const text = `The answer';
const chunk2 = 'is 42 times "big" today`\nrun(text)';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const shiki = stage.own(await createHighlighter({ langs: ['js'], themes: ['catppuccin-macchiato'] }));
  const opts = { lang: 'js', theme: 'catppuccin-macchiato' } as const;

  const a = stage.pane('gh-a');
  const b = stage.pane('gh-b');
  const c = stage.pane('gh-c');
  const rows = [
    [a, 'chunk 1'],
    [b, 'chunk 2, highlighted alone'],
    [c, 'chunk 2, with the state read from chunk 1 hast'],
  ] as const;
  const bodies = rows.map(([pane, text]) => {
    const t = document.createElement('div');
    t.className = 'gh-tag';
    t.textContent = text;
    const body = document.createElement('div');
    pane.append(t, body);
    return body;
  });

  // No second highlighting pass: the state was kept while chunk 1 was turned into hast.
  const root = shiki.codeToHast(chunk1, opts);
  const state = shiki.getLastGrammarState(root);
  stage.show(bodies[0]!, shiki.codeToHtml(chunk1, opts));
  let withState = false;
  const paint = () => {
    stage.show(bodies[1]!, shiki.codeToHtml(chunk2, opts));
    stage.show(bodies[2]!, shiki.codeToHtml(chunk2, { ...opts, grammarState: withState ? state : undefined }));
    rows[2][0].classList.toggle('gh-dim', !withState);
  };
  paint();
  stage.say('Chunk 2 starts inside an open template literal, so it is plain string text once the state is passed.');
  const t = stage.toggle('Pass grammarState', { checked: withState, onChange: (v) => { withState = v; paint(); } });
  stage.every(2000, () => { withState = !withState; t?.set(withState); paint(); });
  return stage.dispose;
};

export default mount;
