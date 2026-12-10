// colorsRendering: 'css-vars' (default) or 'none', which skips the other themes' variables
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `fn main() {
    let v: Vec<u32> = (1..=5).map(|x| x * x).collect();
    println!("{v:?}");
}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const row = stage.pane('cr-row');
  const cols = (['css-vars', 'none'] as const).map((mode) => [mode, stage.pane('', row)] as const);
  const pairs = [['snazzy-light', 'dracula'], ['solarized-light', 'solarized-dark'], ['everforest-light', 'everforest-dark']] as const;
  const render = async ([light, dark]: readonly [string, string]) => {
    for (const [mode, col] of cols) {
      const html = await codeToHtml(code, { lang: 'rust', themes: { light, dark }, defaultColor: 'dark', colorsRendering: mode });
      if (stage.disposed) return;
      stage.show(col, html);
      col.dataset['label'] = `colorsRendering: '${mode}' · ${html.length} chars · ${html.split('--shiki-').length - 1} variables`;
    }
    stage.say(`themes: { light: '${light}', dark: '${dark}' }, defaultColor: 'dark'`);
  };
  await render(pairs[0]);
  stage.every(2400, (i) => void render(pairs[(i + 1) % pairs.length]!));
  return stage.dispose;
};

export default mount;
