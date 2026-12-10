// the same source through matchAlgorithm 'v1' and 'v3': they disagree on where a counted range starts
import { codeToHtml } from 'shiki';
import { transformerNotationHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  "// [!code highlight:2]\nlog('a')\nlog('b')\nlog('c')",
  "log('a')\n// [!code highlight:1]\nlog('b')\nlog('c')",
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const panes = (['v1', 'v3'] as const).map((algo) => {
    const box = stage.pane('ma-box');
    const tag = document.createElement('div');
    tag.className = 'ma-tag';
    tag.textContent = `matchAlgorithm: '${algo}'`;
    const body = document.createElement('div');
    box.append(tag, body);
    return { algo, body };
  });
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const out = await Promise.all(
      panes.map((p) => codeToHtml(samples[i]!, { lang: 'js', theme: 'github-dark', transformers: [transformerNotationHighlight({ matchAlgorithm: p.algo })] })),
    );
    if (stage.disposed || mine !== ticket) return;
    panes.forEach((p, n) => stage.show(p.body, out[n]!));
    stage.say('Highlighted lines are tinted. The source text is identical on both sides.');
  };
  stage.button('Next source', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1800 : 2600, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
