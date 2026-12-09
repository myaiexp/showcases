// Every command point of a getPath result mapped through a function (wave, arc, perspective, pinch)
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage, GUIDE, INK } from '../../shared/stage.ts';

type Warp = (x: number, y: number, t: number, w: { cx: number; cy: number; half: number }) => [number, number];
const WARPS: Record<string, Warp> = {
  wave: (x, y, t, w) => [x, y + Math.sin((x - w.cx) / 28 + t / 400) * 14],
  arc: (x, y, _t, w) => {
    const angle = ((x - w.cx) / w.half) * 1.1;
    const r = 220 + (w.cy - y);
    return [w.cx + Math.sin(angle) * r, w.cy + 220 - Math.cos(angle) * r];
  },
  perspective: (x, y, t, w) => {
    const depth = 1 - 0.35 * Math.sin(t / 900) * ((x - w.cx) / w.half);
    return [w.cx + (x - w.cx) * depth, w.cy + (y - w.cy) * depth];
  },
  pinch: (x, y, t, w) => {
    const d = (x - w.cx) / w.half;
    return [x, w.cy + (y - w.cy) * (0.45 + 0.55 * Math.abs(d)) * (1 + 0.2 * Math.sin(t / 600))];
  },
};

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'getPath gives plain pixel coordinates, so a warp is a function on (x, y) applied to every point of every M, L, C and Q.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = 'WARP';
  let mode = 'wave';

  function draw(t: number) {
    stage.clear();
    const size = Math.min(stage.height * 0.45, (stage.width * 0.7) / font.getAdvanceWidth(text, 1));
    const width = font.getAdvanceWidth(text, size);
    const cx = stage.width / 2;
    const cy = stage.height / 2 + (mode === 'arc' ? -60 : 0);
    const base = font.getPath(text, cx - width / 2, cy + size * 0.35, size);
    const warp = WARPS[mode]!;
    const w = { cx, cy: cy + size * 0.35, half: width / 2 };

    const out = new opentype.Path();
    out.fill = INK;
    let cx0 = 0;
    let cy0 = 0;
    for (const c of base.commands) {
      if (c.type === 'Z') {
        out.close();
        continue;
      }
      // Every point goes through the warp. A straight line is cut into pieces first, so it can bend.
      if (c.type === 'M') out.moveTo(...warp(c.x, c.y, t, w));
      else if (c.type === 'L') {
        for (let i = 1; i <= 10; i++) out.lineTo(...warp(cx0 + ((c.x - cx0) * i) / 10, cy0 + ((c.y - cy0) * i) / 10, t, w));
      } else if (c.type === 'Q') {
        out.quadTo(...warp(c.x1, c.y1, t, w), ...warp(c.x, c.y, t, w));
      } else {
        out.curveTo(...warp(c.x1, c.y1, t, w), ...warp(c.x2, c.y2, t, w), ...warp(c.x, c.y, t, w));
      }
      cx0 = c.x;
      cy0 = c.y;
    }
    out.draw(g);
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = GUIDE;
    g.fillText(`warp: ${mode} · ${base.commands.length} commands mapped`, 10, stage.height - 10);
  }

  let n = 0;
  if (stage.preview) {
    stage.every(2200, () => (mode = Object.keys(WARPS)[++n % 4]!));
  }
  stage.frame((t) => draw(t));
  stage.text('Text', { value: text, onChange: (v) => (text = v || ' ') });
  stage.select('Warp', { options: Object.keys(WARPS).map((k) => ({ label: k, value: k })), value: mode, onChange: (v) => (mode = v) });
  return stage.dispose;
};

export default mount;
