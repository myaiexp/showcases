// transformerNotationHighlight: Both highlight and hl add the class highlighted.
import { codeToHtml } from 'shiki';
import { transformerNotationHighlight } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const items = load()
const first = items[0] // [!code highlight]
const second = items[1]
const last = items.at(-1) // [!code hl]
render(first, last)`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'transformerNotationHighlight() on', tf: () => [transformerNotationHighlight()] },
  { label: 'no transformer', tf: () => [] },
];

const base = { lang: 'js', theme: 'vitesse-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nh-tag');
  const view = stage.pane('nh-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(code, { ...base, transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    stage.say('Both highlight and hl add the class highlighted.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
