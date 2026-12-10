// With a light and a dark theme the fences carry both colours as CSS variables, and one class flips the page
import { fromHighlighter } from '@shikijs/markdown-it/core';
import MarkdownIt from 'markdown-it';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { markdownView } from '../../shared/markdown-view.ts';
import './style.css';

const source = `## Dual themes

Both palettes are in the HTML.

\`\`\`sh
pnpm add shiki
pnpm add -D @shikijs/markdown-it
\`\`\`

\`\`\`ts
const mode = 'light' as const
\`\`\``;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const highlighter = stage.own(await createHighlighter({ themes: ['vitesse-light', 'vitesse-dark'], langs: ['ts', 'sh'] }));
  const view = markdownView(stage);

  const md = MarkdownIt();
  // `themes` instead of `theme`: every token gets --shiki-light and --shiki-dark, colour is the light one.
  md.use(fromHighlighter(highlighter, { themes: { light: 'vitesse-light', dark: 'vitesse-dark' } }));
  view.show(source, md.render(source));

  const flip = (dark: boolean) => view.out.classList.toggle('mk-dark', dark);
  stage.say('The page is rendered once. Switching only flips a class that makes the CSS read the dark variables.');
  const toggle = stage.toggle('Dark mode', { checked: false, onChange: flip });
  stage.every(stage.preview ? 1800 : 3500, (n) => {
    flip(n % 2 === 0);
    toggle?.set(n % 2 === 0);
  });

  return stage.dispose;
};

export default mount;
