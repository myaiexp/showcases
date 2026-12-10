// A pull-request view built from comment notations: diff lines, an error, a warning and a highlighted word
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationWordHighlight,
  transformerRenderLineNumber,
} from '@shikijs/transformers';
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// The [!code …] comments are notations: the transformers read them, mark the line, and remove them.
const reviews: [title: string, code: string][] = [
  ['fetch.ts · retry with backoff', `export async function load(url: string) {
  // [!code word:retries]
  const res = await fetch(url) // [!code --]
  let retries = 3 // [!code ++]
  let res = await fetch(url) // [!code ++]
  while (!res.ok && retries-- > 0) { // [!code ++]
    await sleep(2 ** (3 - retries) * 100) // [!code ++]
    res = await fetch(url) // [!code ++]
  } // [!code ++]
  return res.json() // [!code warning]
}`],
  ['cart.ts · totals in cents', `export function total(items: Item[]) {
  // [!code word:cents]
  return items.reduce((s, i) => s + i.price, 0) // [!code --]
  const cents = items.reduce( // [!code ++]
    (s, i) => s + Math.round(i.price * 100) * i.qty, // [!code ++]
    0, // [!code ++]
  ) // [!code ++]
  return cents / 100
  return total.toFixed(2) // [!code error]
}`],
];

const transformers = [
  transformerNotationDiff(),
  transformerNotationErrorLevel(),
  transformerNotationWordHighlight(),
  transformerRenderLineNumber(),
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const head = stage.pane('cr-head');
  const body = stage.pane('cr-body');

  const show = async (i: number) => {
    const [title, code] = reviews[i]!;
    const html = await codeToHtml(code, { lang: 'ts', theme: 'github-dark-default', transformers });
    if (stage.disposed) return;
    head.textContent = title;
    stage.show(body, html);
    const added = body.querySelectorAll('.line.diff.add').length;
    const removed = body.querySelectorAll('.line.diff.remove').length;
    stage.say(`+${added} −${removed}: classes the transformers added (diff add/remove, highlighted error/warning, highlighted-word), styled by this example's CSS.`);
  };

  let i = 0;
  await show(0);
  stage.select('File', { options: reviews.map(([title], n) => ({ value: n, label: title })), onChange: (n) => void show((i = n)) });
  if (stage.preview) stage.every(3200, () => void show((i = (i + 1) % reviews.length)));

  return stage.dispose;
};

export default mount;
