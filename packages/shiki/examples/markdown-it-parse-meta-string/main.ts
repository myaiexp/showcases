// parseMetaString turns title="app.ts" in a fence into meta, and a small transformer prints it above the code
import { fromHighlighter } from '@shikijs/markdown-it/core';
import MarkdownIt from 'markdown-it';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { markdownView } from '../../shared/markdown-view.ts';
import './style.css';

const titles = ['app.ts', 'server.ts', 'lib/math.ts'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const highlighter = stage.own(await createHighlighter({ themes: ['vesper'], langs: ['ts'] }));
  const view = markdownView(stage);

  const md = MarkdownIt();
  md.use(
    fromHighlighter(highlighter, {
      theme: 'vesper',
      // Gets the raw text after the language and returns what to merge into `meta`.
      parseMetaString: (raw) => {
        const found = /title="([^"]*)"/.exec(raw);
        return found ? { title: found[1] } : {};
      },
      transformers: [
        {
          name: 'title-from-meta',
          // `this.options.meta` is what parseMetaString returned, merged with the `meta` option.
          pre(node) {
            const title = this.options.meta?.['title'];
            if (typeof title === 'string') node.properties['data-title'] = title;
          },
        },
      ],
    }),
  );

  const render = (title: string) => {
    const source = `## A named file\n\n\`\`\`ts title="${title}"\nexport const answer = 42\nexport const twice = answer * 2\n\`\`\`\n\n\`\`\`ts\nconsole.log(twice)\n\`\`\``;
    view.show(source, md.render(source));
  };
  render(titles[0]!);

  stage.say('The second fence has no title, so its meta is empty and no bar is drawn.');
  stage.text('Title', { value: titles[0]!, on: 'input', onChange: render });
  stage.every(stage.preview ? 1800 : 3200, (n) => render(titles[(n + 1) % titles.length]!));

  return stage.dispose;
};

export default mount;
