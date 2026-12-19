// Word Breakout canvas painting: wall, paddle rule, ball, falling letters, overlay cards
import { measureNaturalWidth, prepare } from '@chenglou/pretext';
import { HUD_H, type Game } from './game.ts';

const INK = '#f1e8d8';
const ACCENT = '#ff7a45';
const GROUND = '#14110f';

/** The largest whole-pixel size (up to `max`) at which `text` is one line within `maxW`, via Pretext. */
function fitLine(text: string, weight: number, maxW: number, max: number): number {
  const key = `${weight}|${max}|${maxW}|${text}`;
  const hit = fitted.get(key);
  if (hit !== undefined) return hit;
  let found = 10;
  for (let px = max; px > 10; px--) {
    if (measureNaturalWidth(prepare(text, `${weight} ${px}px PxInter`)) <= maxW) {
      found = px;
      break;
    }
  }
  if (fitted.size >= 64) fitted.clear();
  fitted.set(key, found);
  return found;
}

const fitted = new Map<string, number>();

function centred(c: CanvasRenderingContext2D, text: string, weight: number, max: number, x: number, y: number, maxW: number, color: string): void {
  const px = fitLine(text, weight, maxW, max);
  c.font = `${weight} ${px}px PxInter`;
  c.fillStyle = color;
  c.textAlign = 'center';
  c.fillText(text, x, y);
}

export function paint(c: CanvasRenderingContext2D, g: Game, dpr: number, paused: boolean, preview: boolean): void {
  const { w, h } = g;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = GROUND;
  c.fillRect(0, 0, w, h);
  // a faint ruled line under the HUD and a glow behind the wall
  c.fillStyle = 'rgba(241,232,216,0.14)';
  c.fillRect(12, HUD_H - 1, w - 24, 1);
  const glow = c.createRadialGradient(w / 2, HUD_H + 80, 10, w / 2, HUD_H + 80, w * 0.7);
  glow.addColorStop(0, 'rgba(255,122,69,0.07)');
  glow.addColorStop(1, 'rgba(255,122,69,0)');
  c.fillStyle = glow;
  c.fillRect(0, HUD_H, w, h);

  // the wall: each word at its displayed rectangle, in the exact font Pretext measured
  c.font = g.font;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.globalAlpha = g.phase === 'card' ? Math.min(1, g.phaseT / 0.6) : 1;
  g.text.words.forEach((word, i) => {
    const r = g.displayed(i);
    if (!r) return;
    c.fillStyle = g.text.power.has(i) ? ACCENT : INK;
    c.fillText(word, r.x, r.y + r.h / 2 + 1);
  });
  c.globalAlpha = 1;

  // letters of broken words
  c.font = g.font;
  c.textAlign = 'center';
  for (const p of g.particles) {
    if (!p.on) continue;
    c.globalAlpha = Math.max(0, 1 - p.age / p.life);
    c.fillStyle = INK;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    c.fillText(p.ch, 0, 0);
    c.restore();
  }
  c.globalAlpha = 1;

  // the paddle is a typographic rule with serifed ends
  const pd = g.paddle;
  const wide = pd.w > pd.base * 1.1;
  c.fillStyle = wide ? ACCENT : INK;
  c.fillRect(pd.x - pd.w / 2, pd.y - pd.h / 2, pd.w, pd.h);
  c.fillRect(pd.x - pd.w / 2, pd.y - 7, 2, 14);
  c.fillRect(pd.x + pd.w / 2 - 2, pd.y - 7, 2, 14);

  // the ball is a full stop
  c.fillStyle = INK;
  c.beginPath();
  c.arc(g.ball.x, g.ball.y, g.ball.r, 0, Math.PI * 2);
  c.fill();

  c.textBaseline = 'alphabetic';
  const cx = w / 2;
  const cy = HUD_H + (h - HUD_H) * 0.58;
  if (g.phase === 'card' || g.phase === 'over' || paused) {
    c.fillStyle = 'rgba(20,17,15,0.72)';
    c.fillRect(0, HUD_H, w, h - HUD_H);
  }
  if (g.phase === 'card') {
    const a = Math.min(1, g.phaseT / 0.4);
    c.globalAlpha = a;
    centred(c, `Level ${g.level} · ${g.text.title}`, 700, 28, cx, cy, w - 40, INK);
    centred(c, 'Break the paragraph', 500, 14, cx, cy + 26, w - 40, 'rgba(241,232,216,0.6)');
    c.globalAlpha = 1;
  } else if (g.phase === 'over') {
    centred(c, 'Game over', 700, 34, cx, cy, w - 40, ACCENT);
    centred(c, `${g.score} points`, 500, 16, cx, cy + 28, w - 40, INK);
    if (!preview) centred(c, 'Tap or press Space to play again', 500, 13, cx, cy + 52, w - 40, 'rgba(241,232,216,0.6)');
  } else if (paused) {
    centred(c, 'Paused', 700, 30, cx, cy, w - 40, INK);
  } else if (g.phase === 'ready' && !preview) {
    centred(c, 'Tap or press Space to launch', 500, 13, cx, g.paddle.y - 26, w - 40, 'rgba(241,232,216,0.55)');
  }
}
