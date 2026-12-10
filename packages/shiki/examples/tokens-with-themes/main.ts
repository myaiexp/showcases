// codeToTokensWithThemes: one tokenization, a colour per theme on every token
import { codeToTokensWithThemes } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = ['const sum = (a, b) => a + b // add', 'if (user?.isAdmin) throw new Error("nope")', 'export default { port: 8080, debug: true }'];
const themes = { light: 'github-light', dark: 'github-dark', nord: 'nord' } as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const table = stage.pane('tw-table');

  const render = async (code: string) => {
    const [line = []] = await codeToTokensWithThemes(code, { lang: 'js', themes });
    if (stage.disposed) return;
    table.replaceChildren();
    for (const name of Object.keys(themes) as (keyof typeof themes)[]) {
      const row = document.createElement('div');
      row.className = `tw-row tw-${name}`;
      const label = document.createElement('b');
      label.textContent = name;
      row.append(label);
      for (const token of line) {
        const span = document.createElement('span');
        span.textContent = token.content;
        span.style.color = token.variants[name]?.color ?? '';
        row.append(span);
      }
      table.append(row);
    }
    stage.say(`${line.length} tokens, each with variants: { ${Object.keys(themes).join(', ')} }`);
  };

  stage.select('Line', { options: samples.map((s) => ({ value: s, label: s })), onChange: (s) => void render(s) });
  await render(samples[0]!);
  if (stage.preview) stage.every(2000, (i) => void render(samples[(i + 1) % samples.length]!));
  return stage.dispose;
};

export default mount;
