// explicitTrigger and the meta string: Only the first rendering carries the trigger word.
import { codeToHtml } from 'shiki';
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `function sum(xs: Array<number>) {
  const m = [[1, 2], [3, [4]]]
  return xs.map((x) => (x * (2 + 1)))
}`;

// Each variant builds fresh transformers, so nothing carries over between renders.
const variants = [
  { label: 'meta __raw: \'colorize-brackets\'', tf: () => [transformerColorizedBrackets({ explicitTrigger: true })], extra: { meta: { __raw: 'colorize-brackets' } } as const },
  { label: 'meta __raw: \'title=a.ts\'', tf: () => [transformerColorizedBrackets({ explicitTrigger: true })], extra: { meta: { __raw: 'title=a.ts' } } as const },
  { label: 'no meta', tf: () => [transformerColorizedBrackets({ explicitTrigger: true })] },
];

const base = { lang: 'ts', theme: 'dark-plus' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('cbet-tag');
  const view = stage.pane('cbet-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + variants.length) % variants.length;
    const mine = ++ticket;
    const v = variants[i]!;
    const html = await codeToHtml(code, { ...base, ...v.extra, transformers: v.tf() });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = v.label;
    stage.say('Only the first rendering carries the trigger word.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1520 : 1900, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
