// lang: 'text' (or 'txt', 'plain') bypasses highlighting: the fallback for unknown languages
import { bundledLanguages, codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const pastes: [lang: string, code: string][] = [
  ['js', 'const ok = [1, 2, 3].every((n) => n > 0)'],
  ['brainfudge', '++++++++[>++++[>++>+++<<-]>+<<-]>>.>+.'],
  ['toml', '[server]\nport = 8080\nhost = "0.0.0.0"'],
  ['logfile', '2026-12-10 06:21:36 INFO started in 412ms'],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 200 });
  const out = stage.pane();
  const show = async ([asked, code]: [string, string]) => {
    const lang = asked in bundledLanguages ? asked : 'text';
    const html = await codeToHtml(code, { lang, theme: 'kanagawa-lotus' });
    if (stage.disposed) return;
    stage.show(out, html);
    stage.say(`code fence says '${asked}' → lang: '${lang}'`);
  };
  await show(pastes[0]!);
  stage.every(1700, (i) => void show(pastes[(i + 1) % pastes.length]!));
  return stage.dispose;
};

export default mount;
