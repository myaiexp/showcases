// One snippet repainted in every bundled theme in turn, each one loaded on demand by the codeToHtml shorthand
import { bundledThemesInfo, codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `// Count words, most frequent first
export function topWords(text: string, n = 3) {
  const counts = new Map<string, number>()
  for (const word of text.toLowerCase().match(/\\w+/g) ?? [])
    counts.set(word, (counts.get(word) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, n)
}`;

// Cards are ~280px wide: a shorter snippet that fits without clipping.
const short = `// Count words
function top(text: string) {
  const n = new Map<string, number>()
  for (const w of text.split(/\\s+/))
    n.set(w, (n.get(w) ?? 0) + 1)
  return [...n].sort((a, b) => b[1] - a[1])
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const frame = stage.pane('tc-frame');
  const label = stage.pane('tc-label');

  let i = 0;
  let shown = 0;
  const paint = async (index: number) => {
    i = (index + bundledThemesInfo.length) % bundledThemesInfo.length;
    const info = bundledThemesInfo[i]!;
    const ticket = ++shown;
    // The shorthand imports the theme the first time it is named, then caches it.
    const html = await codeToHtml(stage.preview ? short : code, { lang: 'ts', theme: info.id });
    if (stage.disposed || ticket !== shown) return;
    const slide = document.createElement('div');
    slide.className = 'tc-slide';
    stage.show(slide, html);
    frame.append(slide);
    slide.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
    // Keep only the newest two slides: the old one stays under the fade, then goes.
    while (frame.children.length > 2) frame.firstElementChild!.remove();
    label.textContent = `${info.displayName} · ${info.type} · ${i + 1}/${bundledThemesInfo.length}`;
  };

  stage.say(`${bundledThemesInfo.length} themes ship with shiki, as lazy chunks: a theme is fetched only when it is used.`);
  stage.button('◀', { onClick: () => void paint(i - 1) });
  stage.button('▶', { onClick: () => void paint(i + 1) });
  stage.select('Theme', {
    options: bundledThemesInfo.map((t, n) => ({ value: n, label: t.displayName })),
    onChange: (n) => void paint(n),
  });
  void paint(0);
  stage.every(stage.preview ? 1400 : 2200, () => void paint(i + 1));

  return stage.dispose;
};

export default mount;
