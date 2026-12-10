// createCssVariablesTheme: a theme whose every colour is a --shiki-* CSS variable you define
import { createCssVariablesTheme, createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `/** Clamp n into [lo, hi] */
export function clamp(n: number, lo = 0, hi = 1) {
  return Math.min(hi, Math.max(lo, n))
}
const label = \`\${clamp(1.4) * 100}%\` // "100%"`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const theme = createCssVariablesTheme({ name: 'css-variables', variablePrefix: '--shiki-', variableDefaults: {}, fontStyle: true });
  const highlighter = stage.own(await createHighlighter({ langs: ['ts'], themes: [theme] }));
  const box = stage.pane('cv-box');
  stage.show(box, highlighter.codeToHtml(code, { lang: 'ts', theme: 'css-variables' }));

  const palettes = ['cv-ocean', 'cv-sunset', 'cv-mono'];
  const set = (cls: string) => {
    box.classList.remove(...palettes);
    box.classList.add(cls);
    stage.say(`class="${cls}": same HTML, another set of --shiki-token-* values`);
  };
  stage.select('Palette', { options: palettes.map((p) => ({ value: p, label: p.slice(3) })), onChange: set });
  set(palettes[0]!);
  stage.every(1600, (i) => set(palettes[(i + 1) % palettes.length]!));
  return stage.dispose;
};

export default mount;
