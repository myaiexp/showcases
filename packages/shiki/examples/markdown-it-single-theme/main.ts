// markdown-it renders a Markdown page whose code fences are highlighted by the plugin's default export, one theme at a time
import markdownItShiki from '@shikijs/markdown-it';
import MarkdownIt from 'markdown-it';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { markdownView } from '../../shared/markdown-view.ts';

const source = `## Quick start

Install with \`pnpm add shiki\`, or read
[the guide](https://shiki.style).

\`\`\`ts
import { codeToHtml } from 'shiki'

const html = await codeToHtml(code, {
  lang: 'ts',
  theme: 'github-dark',
})
\`\`\``;

const themes = ['github-dark', 'nord', 'rose-pine'];
// The default export builds a highlighter it never hands back, so it cannot be disposed.
// Keep one per theme for the whole page instead of one per mount.
const plugins = new Map<string, ReturnType<typeof markdownItShiki>>();
const pluginFor = (theme: string) => {
  if (!plugins.has(theme)) plugins.set(theme, markdownItShiki({ theme: theme as 'nord', langs: ['ts', 'sh'] }));
  return plugins.get(theme)!;
};

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const view = markdownView(stage);

  const render = async (theme: string) => {
    const md = MarkdownIt();
    // `theme` is one theme name; the plugin loads it with the languages listed in `langs`.
    md.use(await pluginFor(theme));
    if (!stage.disposed) view.show(source, md.render(source));
  };
  await render(themes[0]!);

  let i = 0;
  stage.say('markdown-it calls the plugin for every fence; the plugin returns Shiki\'s HTML for it.');
  stage.select('Theme', { options: themes.map((t) => ({ value: t, label: t })), onChange: (t) => void render(t) });
  stage.every(stage.preview ? 2500 : 4000, () => void render(themes[++i % themes.length]!));

  return stage.dispose;
};

export default mount;
