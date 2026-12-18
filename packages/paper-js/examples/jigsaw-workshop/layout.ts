// Layout plan: size the board so a tray of loose pieces fits around it, and deal slots in the tray
import paper from 'paper';
import { SCENE_H, SCENE_W } from './art.ts';

export interface Plan {
  /** View zoom and centre (project units) that put the board where the plan wants it. */
  zoom: number;
  center: paper.Point;
  /** Changes when the arrangement does, so a resize that keeps it leaves pieces where they are. */
  key: string;
  /** The area loose pieces must stay inside (project units): the canvas below the control bar. */
  area: paper.Rectangle;
  /** `n` distinct spots for piece centres, in random order. */
  slots(n: number, rand: () => number): paper.Point[];
}

interface Tray {
  x: number;
  y: number;
  w: number;
  h: number;
  cols: number;
  rows: number;
}

/**
 * The board is always the whole scene. Looking from big to small, the first scale at which the
 * canvas has room for every piece beside the board (left and right when it is wide, above and
 * below when it is tall) wins. If none does (a phone, a tiny card) the board stays large and the
 * pieces are staggered over it from the outside in, so the middle of the guide stays visible.
 */
export function planLayout(size: { width: number; height: number }, inset: number, n: number, cell: [number, number]): Plan {
  const W = size.width;
  const H = size.height;
  const T = Math.min(inset, H * 0.35);
  const Ha = H - T;
  const sMax = Math.min(W / SCENE_W, Ha / SCENE_H);
  const small = Math.min(cell[0], cell[1]);
  const pw = cell[0] * 1.05;
  const ph = cell[1] * 1.05;

  let tray: Tray[] | null = null;
  let zoom = sMax * 0.85;
  let mode = 'overlap';
  for (let s = sMax * 0.92; s >= Math.max(0.4 * sMax, 40 / small); s *= 0.97) {
    const sideW = (W - SCENE_W * s) / 2;
    const sc = Math.floor(sideW / (pw * s));
    const sr = Math.floor(Ha / (ph * s));
    const rowH = (Ha - SCENE_H * s) / 2;
    const vr = Math.floor(rowH / (ph * s));
    const vc = Math.floor(W / (pw * s));
    const sides = sc > 0 && sr > 0 && 2 * sc * sr >= n;
    const rows = vr > 0 && vc > 0 && 2 * vr * vc >= n;
    if (!sides && !rows) continue;
    zoom = s;
    if (sides && (W >= Ha || !rows)) {
      mode = 'sides';
      tray = [
        { x: 0, y: T, w: sideW, h: Ha, cols: sc, rows: sr },
        { x: W - sideW, y: T, w: sideW, h: Ha, cols: sc, rows: sr },
      ];
    } else {
      mode = 'rows';
      tray = [
        { x: 0, y: T, w: W, h: rowH, cols: vc, rows: vr },
        { x: 0, y: H - rowH, w: W, h: rowH, cols: vc, rows: vr },
      ];
    }
    break;
  }

  // The board sits in the middle of the canvas below the bar.
  const boardAt = new paper.Point(W / 2, T + Ha / 2);
  const centre = new paper.Point(SCENE_W / 2 - (boardAt.x - W / 2) / zoom, SCENE_H / 2 - (boardAt.y - H / 2) / zoom);
  const toProject = (x: number, y: number): paper.Point => new paper.Point(centre.x + (x - W / 2) / zoom, centre.y + (y - H / 2) / zoom);
  const m = 3;
  const topLeft = toProject(m, T + m);
  const area = new paper.Rectangle(topLeft, toProject(W - m, H - m));

  return {
    zoom,
    center: centre,
    key: `${mode}:${Math.round(zoom * 50)}:${W}x${H}`,
    area,
    slots(count, rand) {
      const spots: { x: number; y: number }[] = [];
      if (tray) {
        for (const t of tray) {
          const cw = t.w / t.cols;
          const ch = t.h / t.rows;
          for (let c = 0; c < t.cols; c++) {
            for (let r = 0; r < t.rows; r++) {
              spots.push({ x: t.x + (c + 0.5 + (rand() - 0.5) * 0.12) * cw, y: t.y + (r + 0.5 + (rand() - 0.5) * 0.12) * ch });
            }
          }
        }
        for (let i = spots.length - 1; i > 0; i--) {
          const j = Math.floor(rand() * (i + 1));
          [spots[i], spots[j]] = [spots[j]!, spots[i]!];
        }
      } else {
        // Brick-staggered grid over the whole canvas, outermost slots first.
        let step = small * zoom * 0.9;
        for (;;) {
          spots.length = 0;
          for (let r = 0, y = T + step / 2; y < H; r++, y += step * 0.9) {
            for (let x = (r % 2) * step * 0.5 + step / 2; x < W; x += step) spots.push({ x, y });
          }
          if (spots.length >= count || step < 12) break;
          step *= 0.9;
        }
        const d = (p: { x: number; y: number }): number => Math.hypot(p.x - boardAt.x, (p.y - boardAt.y) * 1.4);
        spots.sort((a, b) => d(b) - d(a) + (rand() - 0.5) * 20);
      }
      return spots.slice(0, count).map((p) => toProject(p.x, p.y));
    },
  };
}
