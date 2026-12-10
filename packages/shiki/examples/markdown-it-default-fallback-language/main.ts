// A fence with no language and one with an unknown language, handled by defaultLanguage and fallbackLanguage
import { fromHighlighter } from '@shikijs/markdown-it/core';
import MarkdownIt from 'markdown-it';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { markdownView } from '../../shared/markdown-view.ts';

const source = `A known language:

\`\`\`ts
const a: number = 1
\`\`\`

No language at all:

\`\`\`
def hi(): return 1
\`\`\`

An unknown one:

\`\`\`wibble
def hi(): return 1
\`\`\``;

const choices = ['text', 'ts', 'python'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const highlighter = stage.own(await createHighlighter({ themes: ['catppuccin-latte'], langs: ['ts', 'python'] }));
  const view = markdownView(stage);

  const render = (defaultLanguage: string, fallbackLanguage: string) => {
    const md = MarkdownIt();
    md.use(
      fromHighlighter(highlighter, {
        theme: 'catppuccin-latte',
        // Used when the fence names no language.
        defaultLanguage: defaultLanguage as 'ts',
        // Used when the named language is not loaded in the highlighter. Without it, Shiki throws.
        fallbackLanguage: (fallbackLanguage || undefined) as 'ts' | undefined,
      }),
    );
    try {
      view.show(source, md.render(source));
    } catch (err) {
      view.show(source, `<p>${String(err instanceof Error ? err.message : err).replace(/[<>&]/g, '')}</p>`);
    }
  };
  let def: string = 'text';
  let fall: string = '';
  render(def, fall);

  stage.say('"wibble" is not loaded, so without a fallbackLanguage rendering fails with Shiki\'s language-not-found error.');
  stage.select('defaultLanguage', { options: choices.map((c) => ({ value: c, label: c })), value: 'text', onChange: (v) => render((def = v), fall) });
  stage.select('fallbackLanguage', {
    options: [{ value: '', label: '(none)' }, ...choices.map((c) => ({ value: c, label: c }))],
    value: '',
    onChange: (v) => render(def, (fall = v)),
  });
  stage.every(stage.preview ? 2200 : 4000, (n) => {
    const combo = [['text', 'python'], ['python', 'text'], ['ts', 'ts']][n % 3]!;
    render(combo[0]!, combo[1]!);
  });

  return stage.dispose;
};

export default mount;
