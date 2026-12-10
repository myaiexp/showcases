// Bracket colours follow the theme: Bracket colours come from the theme in use, with dark-plus as the fallback.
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
  { label: 'theme: dark-plus', tf: () => [transformerColorizedBrackets()], extra: { theme: 'dark-plus' } as const },
  { label: 'theme: one-dark-pro', tf: () => [transformerColorizedBrackets()], extra: { theme: 'one-dark-pro' } as const },
  { label: 'theme: github-light', tf: () => [transformerColorizedBrackets()], extra: { theme: 'github-light' } as const },
  { label: 'theme: nord', tf: () => [transformerColorizedBrackets()], extra: { theme: 'nord' } as const },
  { label: 'theme: light-plus', tf: () => [transformerColorizedBrackets()], extra: { theme: 'light-plus' } as const },
];

const base = { lang: 'ts', theme: 'dark-plus' } as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const tag = stage.pane('cbt-tag');
  const view = stage.pane('cbt-view');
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
    stage.say('Bracket colours come from the theme in use, with dark-plus as the fallback.');
  };
  stage.select('Option', { options: variants.map((v, n) => ({ value: n, label: v.label })), onChange: (n) => void paint(n) });
  void paint(0);
  stage.every(stage.preview ? 1360 : 1700, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
