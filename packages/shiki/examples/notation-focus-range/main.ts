// Focus several lines at once: focus:N focuses N lines starting below the comment.
import { codeToHtml } from 'shiki';
import { transformerNotationFocus } from '@shikijs/transformers';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';



// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'focus:3', tf: () => [transformerNotationFocus()], code: `import { db } from './db'

// [!code focus:3]
async function save(row) {
  await db.insert(row)
}

export { save }` },
  { label: 'focus:2', tf: () => [transformerNotationFocus()], code: `import { db } from './db'

async function save(row) {
  // [!code focus:2]
  await db.insert(row)
}

export { save }` },
];

const base = { lang: 'js', theme: 'github-dark' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('nfr-tag');
  const view = stage.pane('nfr-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(v.code, { ...base, transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    stage.say('focus:N focuses N lines starting below the comment.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
