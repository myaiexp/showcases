// lang: 'ansi' with the full escape-code palette, coloured by each theme's terminal colours
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const E = '\x1b[';
const names = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
const log = [
  names.map((n, i) => `${E}${30 + i}m${n.padEnd(8)}${E}0m`).join(''),
  names.map((n, i) => `${E}${90 + i}m${('br ' + n).slice(0, 7).padEnd(8)}${E}0m`).join(''),
  names.map((_, i) => `${E}${40 + i}m  ${i}     ${E}0m`).join(''),
  `${E}1mbold${E}0m ${E}2mdim${E}0m ${E}3mitalic${E}0m ${E}4munderline${E}0m ${E}7mreverse${E}0m ${E}9mstrike${E}0m`,
].join('\n');
const themes = ['vitesse-dark', 'one-light', 'tokyo-night', 'gruvbox-dark-medium', 'catppuccin-latte'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const show = async (pane: HTMLElement, theme: string) => {
    const html = await codeToHtml(log, { lang: 'ansi', theme });
    if (stage.disposed) return;
    stage.show(pane, html);
    pane.dataset['theme'] = theme;
  };
  if (stage.preview) {
    const pane = stage.pane('ap-term');
    await show(pane, themes[0]!);
    stage.every(1600, (i) => void show(pane, themes[(i + 1) % themes.length]!));
  } else {
    for (const theme of themes.slice(0, 3)) await show(stage.pane('ap-term'), theme);
  }
  return stage.dispose;
};

export default mount;
