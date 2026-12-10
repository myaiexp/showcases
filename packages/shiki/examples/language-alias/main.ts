// langAlias: your own names for loaded languages
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const samples: [alias: string, code: string][] = [
  ['mycfg', '[database]\nhost = localhost\n; port defaults to 5432\nport = 6543'],
  ['dockerish', 'FROM node:24-alpine\nWORKDIR /app\nCOPY . .\nRUN pnpm install\nCMD ["node", "server.js"]'],
  ['notes', '# Notes\n- **bold** idea\n- see [docs](./docs.md)'],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const highlighter = stage.own(
    await createHighlighter({
      langs: ['ini', 'docker', 'markdown'],
      themes: ['ayu-dark'],
      langAlias: { mycfg: 'ini', dockerish: 'docker', notes: 'markdown' },
    }),
  );
  const out = stage.pane();
  const show = ([alias, code]: [string, string]) => {
    stage.show(out, highlighter.codeToHtml(code, { lang: alias, theme: 'ayu-dark' }));
    stage.say(`lang: '${alias}' → resolveLangAlias: '${highlighter.resolveLangAlias(alias)}'`);
  };
  show(samples[0]!);
  stage.every(1800, (i) => show(samples[(i + 1) % samples.length]!));
  return stage.dispose;
};

export default mount;
