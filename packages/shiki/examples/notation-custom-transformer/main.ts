// createCommentNotationTransformer: a new [!code bookmark] / [!code bookmark:N] notation of our own
import { codeToHtml } from 'shiki';
import { createCommentNotationTransformer } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  "const a = open() // [!code bookmark]\nconst b = read(a)\nclose(a)",
  "// [!code bookmark:2]\nconst a = open()\nconst b = read(a)\nclose(a)",
  "const a = open()\nconst b = read(a)\nclose(a) // [!code bookmark]",
];

const bookmark = createCommentNotationTransformer(
  'bookmark',
  /\s*\[!code bookmark(?::(\d+))?\]/,
  function ([, count], _line, _comment, lines, index) {
    // `index` is the first line the notation applies to; `count` is the optional :N.
    const n = Number(count ?? 1);
    for (let k = index; k < Math.min(index + n, lines.length); k++) this.addClassToHast(lines[k]!, 'bookmark');
    return true;
  },
  'v3',
);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const view = stage.pane('nct-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const html = await codeToHtml(samples[i]!, { lang: 'js', theme: 'vitesse-dark', transformers: [bookmark] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`Source: ${samples[i]!.split('\n').find((l) => l.includes('[!code')) ?? ''}`);
  };
  stage.button('Next source', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1500 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
