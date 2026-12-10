// the codeToHtml shorthand imports each language on first use; getLoadedLanguages shows the growth
import { codeToHtml, getSingletonHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  { lang: 'ocaml', code: 'let rec f n = if n < 2 then n else f (n - 1)' },
  { lang: 'nim', code: 'proc add(a, b: int): int = a + b' },
  { lang: 'zig', code: 'pub fn main() void {}' },
  { lang: 'elixir', code: 'def hi(name), do: "hi #{name}"' },
  { lang: 'haskell', code: 'main = putStrLn "hi"' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('sd-view');
  const list = stage.pane('sd-list');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const { lang, code } = samples[i]!;
    const t0 = performance.now();
    const html = await codeToHtml(code, { lang, theme: 'vitesse-dark' });
    const ms = performance.now() - t0;
    // Read-only look at the page-wide highlighter the shorthand keeps.
    const loaded = (await getSingletonHighlighter()).getLoadedLanguages().filter((l) => samples.some((s) => s.lang === l));
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    list.textContent = `${lang}: ${ms.toFixed(0)} ms (first use imports it)\nloaded from this list: ${loaded.join(', ')}`;
    stage.say('Nothing was named up front; the shorthand loaded each grammar when asked.');
  };
  stage.button('Next language', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1400 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
