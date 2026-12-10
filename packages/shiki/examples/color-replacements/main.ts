// colorReplacements: swap a theme's colours, one hex value for another
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const code = `export async function save(user) {
  if (!user.email) return false
  await db.insert('users', user)
  return true
}`;
// min-dark draws keywords in #f97583; each step maps it somewhere else.
const swaps: (Record<string, string> | undefined)[] = [undefined, { '#f97583': '#58a6ff' }, { '#f97583': '#e3b341', '#b392f0': '#7ee787' }];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const out = stage.pane();
  const show = async (i: number) => {
    const colorReplacements = swaps[i % swaps.length];
    const html = await codeToHtml(code, { lang: 'js', theme: 'min-dark', colorReplacements });
    if (stage.disposed) return;
    stage.show(out, html);
    stage.say(`colorReplacements: ${JSON.stringify(colorReplacements ?? {})}`);
  };
  await show(0);
  stage.every(1700, (i) => void show(i + 1));
  return stage.dispose;
};

export default mount;
