// cssVariablePrefix renames the variables dual themes write (default --shiki-)
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const out = stage.pane();
  const source = stage.pane('vp-source');
  const prefixes = ['--shiki-', '--code-', '--my-app-'];

  const show = async (prefix: string) => {
    const html = await codeToHtml('let x = 1', {
      lang: 'js',
      themes: { light: 'one-light', dark: 'one-dark-pro' },
      cssVariablePrefix: prefix,
    });
    if (stage.disposed) return;
    stage.show(out, html);
    // The raw HTML string, one tag per line, so the variable names are readable.
    source.textContent = html.replace(/></g, '>\n<');
    stage.say(`cssVariablePrefix: '${prefix}'`);
  };
  stage.select('Prefix', { options: prefixes.map((p) => ({ value: p, label: p })), onChange: (p) => void show(p) });
  await show(prefixes[1]!);
  stage.every(2000, (i) => void show(prefixes[(i + 2) % prefixes.length]!));
  return stage.dispose;
};

export default mount;
