// Sample art painted in code: hero and coin sheets, a panel, a crate, discs

/** Every frame of the hero sheet is this many pixels square. */
export const HERO_FRAME = 32;
/** Frames of the hero sheet: 0-3 walk, 4-5 idle, 6 jump, 7 hit. */
export const HERO_FRAMES = 8;
/** Every frame of the coin sheet is this many pixels square. */
export const COIN_FRAME = 24;
export const COIN_FRAMES = 6;

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2d context unavailable');
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

/** One hero frame at (ox, 0): body bobs by `bob`, the legs swing by `swing`, eyes look right. */
function hero(ctx: CanvasRenderingContext2D, ox: number, bob: number, swing: number, hit: boolean): void {
  const body = hit ? '#ff6b6b' : '#4cc3ff';
  // legs
  ctx.fillStyle = '#23364d';
  ctx.fillRect(ox + 9 + swing, 22, 5, 9);
  ctx.fillRect(ox + 18 - swing, 22, 5, 9);
  // body
  ctx.fillStyle = body;
  ctx.fillRect(ox + 7, 8 + bob, 18, 15);
  ctx.fillStyle = '#ffffff55';
  ctx.fillRect(ox + 7, 8 + bob, 18, 3);
  // eyes
  ctx.fillStyle = '#fff';
  ctx.fillRect(ox + 15, 12 + bob, 5, 5);
  ctx.fillRect(ox + 21, 12 + bob, 3, 5);
  ctx.fillStyle = '#10151f';
  ctx.fillRect(ox + 18, 13 + bob, 2, 3);
  ctx.fillRect(ox + 22, 13 + bob, 2, 3);
  // antenna
  ctx.fillStyle = '#ffd34d';
  ctx.fillRect(ox + 15, 4 + bob, 2, 5);
  ctx.fillRect(ox + 14, 2 + bob, 4, 3);
}

/** A 256x32 sheet of eight 32x32 frames (see HERO_FRAMES for what each one is). */
export function heroSheet(): HTMLCanvasElement {
  const [c, ctx] = canvas(HERO_FRAME * HERO_FRAMES, HERO_FRAME);
  const swings = [-4, 0, 4, 0];
  for (let i = 0; i < 4; i++) hero(ctx, i * HERO_FRAME, i % 2 === 0 ? 0 : 1, swings[i] ?? 0, false);
  hero(ctx, 4 * HERO_FRAME, 0, 0, false);
  hero(ctx, 5 * HERO_FRAME, 1, 0, false);
  hero(ctx, 6 * HERO_FRAME, -2, 5, false);
  hero(ctx, 7 * HERO_FRAME, 0, 0, true);
  return c;
}

/** A 144x24 sheet of six 24x24 frames of a coin turning on its edge. */
export function coinSheet(): HTMLCanvasElement {
  const [c, ctx] = canvas(COIN_FRAME * COIN_FRAMES, COIN_FRAME);
  const widths = [20, 15, 8, 3, 8, 15];
  for (let i = 0; i < COIN_FRAMES; i++) {
    const cx = i * COIN_FRAME + COIN_FRAME / 2;
    const w = widths[i] ?? 3;
    ctx.fillStyle = '#b8860b';
    ctx.fillRect(cx - w / 2 - 1, 2, w + 2, 20);
    ctx.fillStyle = '#ffd34d';
    ctx.fillRect(cx - w / 2, 3, w, 18);
    if (w > 10) {
      ctx.fillStyle = '#b8860b';
      ctx.fillRect(cx - 1, 7, 2, 10);
    }
  }
  return c;
}

/** A 48x48 framed panel: 12px corners, plain edges and middle, for a nine-slice. */
export function panelImage(): HTMLCanvasElement {
  const [c, ctx] = canvas(48, 48);
  ctx.fillStyle = '#ffd34d';
  ctx.fillRect(0, 0, 48, 48);
  ctx.fillStyle = '#26324a';
  ctx.fillRect(4, 4, 40, 40);
  ctx.fillStyle = '#34456a';
  ctx.fillRect(12, 12, 24, 24);
  // corner rivets
  ctx.fillStyle = '#fff';
  for (const [x, y] of [6, 40].flatMap((a) => [6, 40].map((b) => [a, b] as const))) ctx.fillRect(x, y, 2, 2);
  return c;
}

/** A square crate with planks and a cross brace. */
export function crateImage(size: number, color = '#b9803f'): HTMLCanvasElement {
  const [c, ctx] = canvas(size, size);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#00000066';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, size - 3, size - 3);
  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.lineTo(size - 2, size - 2);
  ctx.moveTo(size - 2, 2);
  ctx.lineTo(2, size - 2);
  ctx.stroke();
  return c;
}

/** A filled disc, for balls and dots. */
export function discImage(radius: number, color: string): HTMLCanvasElement {
  const [c, ctx] = canvas(radius * 2, radius * 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(radius, radius, radius - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff66';
  ctx.beginPath();
  ctx.arc(radius * 0.7, radius * 0.7, radius * 0.3, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

/** A plain rounded-corner tile of one colour, with a lighter top edge. */
export function blockImage(w: number, h: number, color: string): HTMLCanvasElement {
  const [c, ctx] = canvas(w, h);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff40';
  ctx.fillRect(0, 0, w, 3);
  ctx.fillStyle = '#00000040';
  ctx.fillRect(0, h - 3, w, 3);
  return c;
}
