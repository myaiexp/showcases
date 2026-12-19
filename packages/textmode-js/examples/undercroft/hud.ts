// The HUD layer (status line and message log, printed with markup) and the FIGlet banners
import type { Textmodifier } from 'textmode.js';
import { score, type Game } from './game.ts';

const trim = (text: string, cols: number): string => (text.length > cols ? `${text.slice(0, Math.max(0, cols - 1))}.` : text);
const hearts = (hp: number, max: number): string =>
  `[fg=#ee4455]${'♥'.repeat(hp)}[/fg][fg=#4a2a38]${'♥'.repeat(max - hp)}[/fg]`;

/** Draws the status line at the top and the last few log lines at the bottom of the HUD layer's grid. */
export function drawHud(t: Textmodifier, g: Game, logLines: number, logCols: number): void {
  const { cols, rows } = t.grid!;
  const left = -((cols - 1) >> 1);
  const top = -(rows >> 1);
  t.clear();
  t.printAlign('left', 'top');
  t.charColor(220, 226, 240);
  const status = `${hearts(g.hp, g.maxHp)}  [fg=#f4c542]$ ${g.gold}[/fg]  [fg=#a9bde6]Depth ${g.depth}[/fg]`;
  t.print(`[bg=#07080e] ${status} [/bg]`, left, top);
  const lines = g.log.slice(-logLines);
  const base = top + rows - lines.length - 1;
  lines.forEach((line, i) => {
    const age = lines.length - 1 - i;
    const shade = age === 0 ? '#f0e6d0' : age === 1 ? '#a89c88' : '#6a6458';
    t.print(`[bg=#07080e][fg=${shade}] ${trim(line, logCols)} [/fg][/bg]`, left, base + i);
  });
}

export interface Banner {
  lines: string[];
  rgb: [number, number, number];
  /** The small print under the banner (the score), if any. */
  detail?: string;
  /** Press-to-continue line. */
  prompt?: string;
  born: number;
  /** Fade-in (ms), hold (ms) and fade-out (ms); a banner with no fade-out stays. */
  fade: [number, number, number];
}

export const bannerAlpha = (b: Banner, now: number): number => {
  const age = now - b.born;
  const [inn, hold, out] = b.fade;
  if (age < inn) return age / inn;
  if (out === 0 || age < inn + hold) return 1;
  return Math.max(0, 1 - (age - inn - hold) / out);
};

/** Draws a banner's lines as FIGlet text, stacked and centred, with a detail line and a prompt beneath. */
export function drawBanner(t: Textmodifier, b: Banner, rowsPerLine: number, now: number): void {
  const { rows } = t.grid!;
  t.clear();
  const total = b.lines.length * (rowsPerLine + 1);
  const y0 = -Math.round(total / 2) - (b.detail ? 1 : 0);
  const pulse = 0.82 + 0.18 * Math.sin(now / 260);
  b.lines.forEach((line, i) => {
    const y = y0 + i * (rowsPerLine + 1) + Math.floor(rowsPerLine / 2);
    t.figText(line, 0, y, {
      charColor: (cell) => {
        const k = 0.62 + 0.38 * (1 - cell.row / rowsPerLine);
        return [Math.min(255, b.rgb[0] * k), Math.min(255, b.rgb[1] * k), Math.min(255, b.rgb[2] * k)];
      },
      cellColor: [10, 6, 14],
    });
  });
  t.printAlign('center', 'top');
  t.charColor(236, 230, 214);
  const below = Math.min(rows >> 1, y0 + total + 1);
  if (b.detail) t.print(`[bg=#0a060e] ${b.detail} [/bg]`, 0, below);
  if (b.prompt) t.print(`[fg=#0a060e][bg=#${hex(b.rgb, pulse)}] ${b.prompt} [/bg][/fg]`, 0, below + 2);
}

const hex = (rgb: readonly number[], k: number): string => rgb.map((v) => Math.round(Math.min(255, v * k)).toString(16).padStart(2, '0')).join('');

export const deathDetail = (g: Game): string => `Depth ${g.depth}   Gold ${g.gold}   Slain ${g.kills}   Score ${score(g)}`;
