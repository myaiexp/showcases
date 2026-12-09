// Letters on springs: one path per glyph, each moved, turned and squashed on its own
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

interface Letter {
  path: opentype.Path;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Move the pointer through the word. Font.getPaths gives each glyph its own path, so each can move on its own.' });
  const font = opentype.parse(await fontFile('Changa'));
  let text = 'BOUNCY TYPE';
  let letters: Letter[] = [];

  function layout(): void {
    const size = Math.min(stage.height * 0.4, (stage.width * 0.9) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const y = stage.height / 2 + size * 0.35;
    // One Path per glyph, positioned as getPath would place it; spin each about its box centre.
    letters = font.getPaths(text, x, y, size).map((path) => {
      const box = path.getBoundingBox();
      return { path, cx: (box.x1 + box.x2) / 2, cy: (box.y1 + box.y2) / 2, dx: 0, dy: 0, vx: 0, vy: 0 };
    });
  }
  layout();

  let pointer: [number, number] | null = null;
  const canvas = stage.canvas;
  canvas.addEventListener('pointermove', (e) => (pointer = [e.offsetX, e.offsetY]), { signal: stage.signal });
  canvas.addEventListener('pointerleave', () => (pointer = null), { signal: stage.signal });

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    // In a card, a pretend pointer sweeps along the word.
    const p = stage.preview ? ([stage.width * (0.5 + 0.45 * Math.sin(t / 900)), stage.height * (0.5 + 0.2 * Math.cos(t / 500))] as const) : pointer;
    letters.forEach((l, i) => {
      if (p) {
        const ex = l.cx + l.dx - p[0];
        const ey = l.cy + l.dy - p[1];
        const d2 = ex * ex + ey * ey + 1;
        const push = Math.min(30, 9000 / d2);
        l.vx += (ex / Math.sqrt(d2)) * push * 0.2;
        l.vy += (ey / Math.sqrt(d2)) * push * 0.2;
      }
      // Spring home, damped, with a small idle bob.
      l.vx = (l.vx - l.dx * 0.08) * 0.86;
      l.vy = (l.vy - l.dy * 0.08 + Math.sin(t / 300 + i) * 0.04) * 0.86;
      l.dx += l.vx;
      l.dy += l.vy;

      const speed = Math.hypot(l.vx, l.vy);
      c.save();
      c.translate(l.cx + l.dx, l.cy + l.dy);
      c.rotate(l.vx * 0.04);
      c.scale(1 + speed * 0.01, 1 - speed * 0.008);
      c.translate(-l.cx, -l.cy);
      l.path.fill = speed > 1.5 ? ACCENT : INK;
      l.path.draw(c);
      c.restore();
    });
  });

  stage.text('Text', {
    value: text,
    onChange: (v) => {
      text = v || ' ';
      layout();
    },
  });
  return stage.dispose;
};

export default mount;
