// theme: 'none' bypasses colouring: the fallback for theme names you don't have
import { bundledThemes, codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const user = await db.users.find({ id })
if (!user) throw new NotFound(id)
return user.profile`;
const requests = ['dracula', 'my-company-theme', 'github-dark', 'solarized-ultra'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 200 });
  const out = stage.pane('tn-out');
  const show = async (asked: string) => {
    // Unknown names would throw: check, and fall back to 'none'.
    const theme = asked in bundledThemes ? asked : 'none';
    const html = await codeToHtml(code, { lang: 'ts', theme });
    if (stage.disposed) return;
    stage.show(out, html);
    stage.say(`asked for '${asked}' → theme: '${theme}'`);
  };
  stage.text('Theme name', { value: requests[1]!, on: 'change', onChange: (v) => void show(v.trim()) });
  await show(requests[1]!);
  stage.every(1700, (i) => void show(requests[(i + 2) % requests.length]!));
  return stage.dispose;
};

export default mount;
