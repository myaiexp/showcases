// Wallet maths: stack order, fan, tilt, glare, card size, pay path, money
export const ASPECT = 1.586;
/** Pixels each card behind the front one peeks out while the stack is closed. */
export const PEEK = 22;
/** Fanned spacing as a fraction of the card height. */
export const GAP_K = 0.2;
/** Depth between neighbouring cards, in px of translateZ, when the stack is closed. */
export const DEPTH = 46;
/** How far the fanned deck leans back, in degrees of rotateX. */
export const FAN_LEAN = 16;
/** The strongest tilt, in degrees. */
export const TILT_MAX = 11;
/** Seconds the pay button is held. */
export const HOLD_PAY = 0.9;
/** Seconds of the three legs of a payment: to the terminal, resting on it, back. */
export const PAY_FLY = 0.7;
export const PAY_REST = 1.1;
export const PAY_BACK = 0.65;
/** A press that moves further than this many px is a drag, not a tap. */
export const TAP_SLOP = 8;
/** Transaction rows in the ledger. */
export const MAX_ROWS = 5;

export const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** The order after selecting `id`: it moves to the front, the others keep their order behind it. */
export function bringToFront(order: readonly string[], id: string): string[] {
  return order.includes(id) ? [id, ...order.filter((o) => o !== id)] : [...order];
}

export const slotOf = (order: readonly string[], id: string): number => order.indexOf(id);

/** Fan amount 0..1 while dragging: `base` is 0 (closed) or 1 (open) when the drag began, `dy` the drag's offset. */
export function fanFromDrag(base: 0 | 1, dy: number, reach: number): number {
  return clamp(base + dy / Math.max(1, reach), 0, 1);
}

/** Open or closed after release: the fan projected 0.2 s ahead on the release velocity (px/s), then rounded. */
export function settleFan(fan: number, vy: number, reach: number): boolean {
  return fan + (vy * 0.2) / Math.max(1, reach) >= 0.5;
}

/** Where a card in (fractional) slot `pos` sits: y, depth, scale. `fan` is 0 closed, 1 open. */
export const cardY = (pos: number, fan: number, h: number): number => pos * lerp(PEEK, h * GAP_K, fan);
export const cardZ = (pos: number, fan: number): number => -pos * DEPTH * (1 - 0.75 * fan);
export const cardScale = (pos: number, fan: number): number => 1 - pos * 0.04 * (1 - fan);
export const cardLean = (fan: number): number => fan * FAN_LEAN;
/** How dark the cards behind the front one are. */
export const shadeAt = (base: number, fan: number): number => base * (1 - 0.8 * fan);

/** Card pixel size for a stage `w` by `h`: the fanned deck (card plus three gaps) must fit the height. */
export function cardSize(w: number, h: number, maxW = 380): { cw: number; ch: number } {
  const byHeight = h / (1 + 3 * GAP_K);
  const cw = Math.max(120, Math.min(w * 0.92, maxW, byHeight * ASPECT));
  return { cw: Math.round(cw), ch: Math.round(cw / ASPECT) };
}

export interface Aim {
  /** Pointer position over the card, -1..1 on each axis from its centre. */
  u: number;
  v: number;
  rotateX: number;
  rotateY: number;
}

/** The tilt that turns the card's face towards a pointer at (px, py): its right edge recedes when the pointer is on the right. */
export function aimAt(px: number, py: number, cx: number, cy: number, halfW: number, halfH: number, max = TILT_MAX): Aim {
  const u = clamp((px - cx) / Math.max(1, halfW), -1, 1);
  const v = clamp((py - cy) / Math.max(1, halfH), -1, 1);
  return { u, v, rotateX: -v * max, rotateY: u * max };
}

const r1 = (n: number): number => Math.round(n * 10) / 10;

/** The glare's gradient for the current tilt: a soft light under the pointer, stronger at the edges. */
export function glareBackground(rotateX: number, rotateY: number, max = TILT_MAX): string {
  const u = clamp(rotateY / max, -1, 1);
  const v = clamp(-rotateX / max, -1, 1);
  const alpha = r1((0.06 + 0.34 * Math.min(1, Math.hypot(u, v))) * 100) / 100;
  return `radial-gradient(circle at ${r1(50 + u * 50)}% ${r1(50 + v * 50)}%, rgba(255,255,255,${alpha}) 0%, rgba(255,255,255,0) 62%)`;
}

/** Cents as money: "$2,486.50"; negative with a true minus; `signed` puts a plus on credits. */
export function formatMoney(cents: number, signed = false): string {
  const c = Math.round(cents);
  const n = Math.abs(c);
  const whole = String(Math.floor(n / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const body = `$${whole}.${String(n % 100).padStart(2, '0')}`;
  if (c < 0) return `\u2212${body}`;
  return signed && c > 0 ? `+${body}` : body;
}

/** Balance after paying `amount`; a card that cannot cover it is topped up by `topUp` first. */
export function settle(balance: number, amount: number, topUp: number): { balance: number; toppedUp: boolean } {
  const toppedUp = balance < amount;
  return { balance: (toppedUp ? balance + topUp : balance) - amount, toppedUp };
}

/** True for a press that stayed put: (dx, dy) is how far the pointer moved between down and up. */
export const isTap = (dx: number, dy: number): boolean => Number.isFinite(dx + dy) && Math.hypot(dx, dy) < TAP_SLOP;

/** How far down the front card travels to rest on the terminal, given both centres' page y and the stage's top. */
export const payOffset = (terminalCenterY: number, stageTop: number, ch: number): number => terminalCenterY - (stageTop + ch / 2);

/** The next index in a list of `n`. */
export const nextIndex = (i: number, n: number): number => (i + 1) % n;
