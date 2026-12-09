// One letter from a TrueType font (Q commands) and a CFF font (C commands), with control points and handles shown
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const LETTERS = ['S', 'e', 'g', 'a', 'R'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: Roboto Black, TrueType, each curve has one control point (Q). Right: Fira Sans, CFF, two per curve (C).' });
  const g = stage.ctx;
  const roboto = opentype.parse(await fontFile('Roboto Black'));
  const fira = opentype.parse(await fontFile('Fira Sans'));
  let letter = LETTERS[0]!;

  function panel(font: opentype.Font, left: number, w: number, color: string, label: string) {
    const size = Math.min(stage.height * 0.7, w * 0.9);
    const glyph = font.charToGlyph(letter);
    const x = left + (w - (glyph.advanceWidth * size) / font.unitsPerEm) / 2;
    const y = stage.height * 0.5 + size * 0.34;
    const path = glyph.getPath(x, y, size);
    path.fill = 'rgba(232,230,227,0.18)';
    path.stroke = INK;
    path.strokeWidth = 1.5;
    path.draw(g);

    let prev = { x: 0, y: 0 };
    let ctrls = 0;
    g.lineWidth = 1;
    for (const c of path.commands) {
      if (c.type === 'M') prev = { x: c.x, y: c.y };
      if (c.type === 'Q' || c.type === 'C') {
        const pts: [number, number, number, number][] =
          c.type === 'Q'
            ? [[prev.x, prev.y, c.x1, c.y1], [c.x, c.y, c.x1, c.y1]]
            : [[prev.x, prev.y, c.x1, c.y1], [c.x, c.y, c.x2, c.y2]];
        g.strokeStyle = color;
        g.globalAlpha = 0.55;
        for (const [ax, ay, bx, by] of pts) {
          g.beginPath();
          g.moveTo(ax, ay);
          g.lineTo(bx, by);
          g.stroke();
        }
        g.globalAlpha = 1;
        g.fillStyle = color;
        const cp = c.type === 'Q' ? [[c.x1, c.y1]] : [[c.x1, c.y1], [c.x2, c.y2]];
        for (const [cx, cy] of cp) {
          g.beginPath();
          g.arc(cx!, cy!, 3.5, 0, Math.PI * 2);
          g.fill();
          ctrls++;
        }
      }
      if (c.type !== 'Z') {
        prev = { x: c.x, y: c.y };
        g.fillStyle = INK;
        g.fillRect(c.x - 2.5, c.y - 2.5, 5, 5);
      }
    }
    g.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
    g.fillStyle = color;
    g.fillText(label, left + 8, 18);
    g.fillText(`${ctrls} control points`, left + 8, stage.height - 12);
  }

  function draw() {
    stage.clear();
    const half = stage.width / 2;
    panel(roboto, 0, half, GUIDE, 'Q: quadratic');
    panel(fira, half, half, ACCENT, 'C: cubic');
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.beginPath();
    g.moveTo(half, 10);
    g.lineTo(half, stage.height - 10);
    g.stroke();
  }

  draw();
  let n = 0;
  stage.every(1600, () => {
    if (!stage.preview) return;
    letter = LETTERS[++n % LETTERS.length]!;
    draw();
  });
  stage.select('Letter', { options: LETTERS.map((l) => ({ label: l, value: l })), value: letter, onChange: (v) => { letter = v; draw(); } });
  stage.text('Or any character', { value: letter, size: 3, onChange: (v) => { if (v) { letter = [...v][0]!; draw(); } } });
  return stage.dispose;
};

export default mount;
