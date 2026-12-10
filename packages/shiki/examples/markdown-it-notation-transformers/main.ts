// Comment notations inside a fence turn into diff and highlight styles through transformers passed to the plugin
import { fromHighlighter } from '@shikijs/markdown-it/core';
import { transformerNotationDiff, transformerNotationHighlight } from '@shikijs/transformers';
import MarkdownIt from 'markdown-it';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { markdownView } from '../../shared/markdown-view.ts';
import './style.css';

const source = `## The fix

\`\`\`ts
function area(r: number) {
  return r * r // [!code --]
  return Math.PI * r ** 2 // [!code ++]
}
const a = area(2) // [!code highlight]
\`\`\``;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const highlighter = stage.own(await createHighlighter({ themes: ['github-dark'], langs: ['ts'] }));
  const view = markdownView(stage);

  const render = (diff: boolean, highlight: boolean) => {
    const md = MarkdownIt();
    // Transformers are an option of the plugin, applied to every fence it highlights.
    md.use(
      fromHighlighter(highlighter, {
        theme: 'github-dark',
        transformers: [...(diff ? [transformerNotationDiff()] : []), ...(highlight ? [transformerNotationHighlight()] : [])],
      }),
    );
    view.show(source, md.render(source));
  };
  let diff = true;
  let highlight = true;
  render(diff, highlight);

  stage.say('"// [!code --]", "++" and "highlight" comments are removed from the output and become line classes.');
  stage.toggle('transformerNotationDiff', { checked: true, onChange: (on) => render((diff = on), highlight) });
  stage.toggle('transformerNotationHighlight', { checked: true, onChange: (on) => render(diff, (highlight = on)) });
  stage.every(stage.preview ? 2000 : 3500, (n) => render(n % 3 !== 1, n % 3 !== 2));

  return stage.dispose;
};

export default mount;
