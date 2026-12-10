// The text after the language in a fence, like {1,3}, reaches the transformer as meta and picks the highlighted lines
import { fromHighlighter } from '@shikijs/markdown-it/core';
import { transformerMetaHighlight } from '@shikijs/transformers';
import MarkdownIt from 'markdown-it';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { markdownView } from '../../shared/markdown-view.ts';
import './style.css';

const cycle = ['{1}', '{2-3}', '{1,4}', '{3}'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const highlighter = stage.own(await createHighlighter({ themes: ['night-owl'], langs: ['js'] }));
  const view = markdownView(stage);
  // The plugin puts the whole info string after the language into `meta.__raw`, which this transformer parses.
  const md = MarkdownIt();
  md.use(fromHighlighter(highlighter, { theme: 'night-owl', transformers: [transformerMetaHighlight()] }));

  const render = (meta: string) => {
    const source = `## Highlight by line\n\n\`\`\`js ${meta}\nconst a = 1\nconst b = 2\nconst c = a + b\nlog(c)\n\`\`\``;
    view.show(source, md.render(source));
  };
  render(cycle[0]!);

  stage.say('Lines are counted from 1. Ranges like 2-3 and lists like 1,4 both work.');
  stage.text('Fence meta', { value: cycle[0]!, on: 'input', onChange: render });
  stage.every(stage.preview ? 1500 : 3000, (n) => render(cycle[(n + 1) % cycle.length]!));

  return stage.dispose;
};

export default mount;
