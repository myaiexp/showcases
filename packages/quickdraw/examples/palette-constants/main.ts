// THEMES, SIZES, FONTS and COLOR_IDS drawn as a reference sheet
import { COLOR_IDS, FONT_SIZES, FONTS, SIZE_IDS, SIZES, THEMES, type FontId, type ThemeId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Area = { x: number; y: number; w: number; h: number };
type Painter = (g: CanvasRenderingContext2D, a: Area, theme: ThemeId) => void;

const ink = (theme: ThemeId) => THEMES[theme].colors.black.stroke;
const mono = (px: number) => `${Math.max(8, Math.round(px))}px ui-monospace, monospace`;

// COLOR_IDS x THEMES[theme].colors: stroke as the outline, fill as the body, note as the corner chip.
const colors: Painter = (g, a, theme) => {
  const cols = 6;
  const cw = a.w / cols;
  const ch = a.h / 2;
  g.textAlign = 'center';
  for (const [i, id] of COLOR_IDS.entries()) {
    const x = a.x + (i % cols) * cw;
    const y = a.y + Math.floor(i / cols) * ch;
    const c = THEMES[theme].colors[id];
    const pad = cw * 0.1;
    const bw = cw - pad * 2;
    const bh = ch - pad * 2 - 14;
    g.fillStyle = c.fill;
    g.strokeStyle = c.stroke;
    g.lineWidth = Math.max(2, cw * 0.035);
    g.beginPath();
    g.roundRect(x + pad, y + pad, bw, bh, 8);
    g.fill();
    g.stroke();
    g.fillStyle = c.note;
    g.fillRect(x + pad + bw * 0.62, y + pad + bh * 0.58, bw * 0.3, bh * 0.28);
    g.fillStyle = ink(theme);
    g.font = mono(cw * 0.12);
    g.fillText(id, x + cw / 2, y + ch - pad * 0.7);
  }
  g.textAlign = 'left';
};

// SIZES: stroke widths in page px; FONT_SIZES: the text size for the same name.
const sizes: Painter = (g, a, theme) => {
  const rowH = a.h / SIZE_IDS.length;
  for (const [i, id] of SIZE_IDS.entries()) {
    const y = a.y + rowH * (i + 0.5);
    g.strokeStyle = THEMES[theme].colors.blue.stroke;
    g.lineWidth = SIZES[id] * (a.w / 360);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a.x + a.w * 0.08, y);
    g.lineTo(a.x + a.w * 0.5, y);
    g.stroke();
    g.fillStyle = ink(theme);
    g.font = mono(rowH * 0.3);
    g.fillText(`'${id}'  ${SIZES[id]}px line, ${FONT_SIZES[id]}px text`, a.x + a.w * 0.55, y + rowH * 0.1);
  }
};

// FONTS: one family per FontId, set at FONT_SIZES.m.
const fonts: Painter = (g, a, theme) => {
  const ids = Object.keys(FONTS) as FontId[];
  const rowH = a.h / ids.length;
  for (const [i, id] of ids.entries()) {
    const y = a.y + rowH * (i + 0.5);
    g.fillStyle = ink(theme);
    g.font = `${Math.min(FONT_SIZES.m * (a.w / 360), rowH * 0.62)}px ${FONTS[id]}`;
    g.fillText('Quickdraw', a.x + a.w * 0.06, y + rowH * 0.2);
    g.fillStyle = THEMES[theme].colors.grey.stroke;
    g.font = mono(rowH * 0.22);
    g.fillText(`FONTS.${id}`, a.x + a.w * 0.66, y + rowH * 0.1);
  }
};

const SECTIONS: { name: string; paint: Painter }[] = [
  { name: 'COLOR_IDS x THEMES[theme].colors', paint: colors },
  { name: 'SIZES and FONT_SIZES', paint: sizes },
  { name: 'FONTS', paint: fonts },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 470, hint: 'Every value on this sheet is read from the exports, not copied.' });
  const host = stage.pane();
  const dpr = window.devicePixelRatio || 1;
  const w = host.clientWidth || stage.width;
  const h = host.clientHeight || stage.height;
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  host.append(cv);
  const g = cv.getContext('2d')!;

  let theme: ThemeId = 'dark';
  const sheet = (which: number | 'all', alpha = 1) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1;
    g.fillStyle = THEMES[theme].background;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = alpha;
    g.fillStyle = ink(theme);
    if (which === 'all') {
      // The full sheet: colors on top, sizes and fonts side by side underneath.
      const titleH = 18;
      const split = h * 0.5;
      const label = (text: string, x: number, y: number) => {
        g.font = mono(12);
        g.fillStyle = THEMES[theme].colors.grey.stroke;
        g.fillText(text, x, y);
      };
      label(SECTIONS[0]!.name, 16, 20);
      colors(g, { x: 8, y: titleH + 6, w: w - 16, h: split - titleH - 14 }, theme);
      label(SECTIONS[1]!.name, 16, split + 18);
      sizes(g, { x: 8, y: split + titleH + 6, w: w / 2 - 16, h: h - split - titleH - 14 }, theme);
      label(SECTIONS[2]!.name, w / 2 + 8, split + 18);
      fonts(g, { x: w / 2 + 8, y: split + titleH + 6, w: w / 2 - 20, h: h - split - titleH - 14 }, theme);
    } else {
      const s = SECTIONS[which]!;
      g.font = mono(11);
      g.fillStyle = THEMES[theme].colors.grey.stroke;
      g.fillText(s.name, 8, 16);
      s.paint(g, { x: 6, y: 24, w: w - 12, h: h - 52 }, theme);
    }
    g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
  };

  if (stage.preview) {
    // A card shows one section at a time and fades between them; the paper flips every lap.
    stage.frame((t) => {
      const beat = 2600;
      const k = Math.floor(t / beat);
      const into = (t % beat) / beat;
      theme = Math.floor(k / SECTIONS.length) % 2 ? 'light' : 'dark';
      sheet(k % SECTIONS.length, Math.min(1, into * 6, (1 - into) * 6));
      stage.say(SECTIONS[k % SECTIONS.length]!.name);
    });
  } else {
    stage.select<ThemeId>('theme', {
      options: [{ value: 'dark', label: 'dark' }, { value: 'light', label: 'light' }],
      value: 'dark',
      onChange: (t) => {
        theme = t;
        sheet('all');
        info();
      },
    });
    const info = () => stage.info(`THEMES.${theme}.background = ${THEMES[theme].background}\nTHEMES.${theme}.colors.blue = ${JSON.stringify(THEMES[theme].colors.blue)}`);
    sheet('all');
    info();
    // The bundled hand font lands after first paint; repaint once the fonts settle.
    document.fonts?.ready.then(() => !stage.disposed && sheet('all'), () => {});
  }

  return stage.dispose;
};

export default mount;
