// tokens hook edits ThemedToken colours in place: every string and number gets a fixed colour
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const user = {
  name: 'Ada',
  age: 36,
  city: 'London',
  score: 99.5,
}`;

const themes = ['github-dark', 'nord', 'dracula', 'github-light'] as const;

// Tokens arrive as lines of { content, color, ... }; mutating a token changes its span.
const paintLiterals: ShikiTransformer = {
  name: 'paint-literals',
  tokens(lines) {
    for (const line of lines) {
      for (const token of line) {
        if (/^'.*'$/.test(token.content.trim())) token.color = '#ff7a59';
        else if (/^\d[\d.]*$/.test(token.content.trim())) token.color = '#35d6e8';
      }
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('ht-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + themes.length) % themes.length;
    const mine = ++ticket;
    const html = await codeToHtml(code, { lang: 'js', theme: themes[i]!, transformers: [paintLiterals] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`Theme ${themes[i]}: strings and numbers keep their forced colours, everything else follows the theme.`);
  };
  stage.button('Next theme', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1500 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
