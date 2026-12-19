// Per-word spring physics on a pooled set of spans; asleep when every word rests
export interface Target {
  text: string;
  x: number;
  y: number;
}

interface Word {
  el: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  a: number;
  ta: number;
  delay: number;
  leaving: boolean;
  awake: boolean;
  px: number;
  py: number;
  pa: number;
}

const K = 150; // stiffness
const C = 11; // damping: under critical (2*sqrt(K) = 24.5), so words overshoot and ripple
const RADIUS = 90;
const PUSH = 46;

export class Springs {
  private live: Word[] = [];
  private leaving: Word[] = [];
  private pool: Word[] = [];
  private pointer: { x: number; y: number } | null = null;
  radius = RADIUS;
  /** Offset from a word's origin to its centre, for pointer distance. */
  half = { x: 18, y: 12 };
  /** Fall speed of leaving words, px/s². */
  private gravity = 1500;

  private layer: HTMLElement;

  constructor(layer: HTMLElement) {
    this.layer = layer;
  }

  private take(): Word {
    const w = this.pool.pop();
    if (w) {
      w.el.style.display = '';
      return w;
    }
    const el = document.createElement('span');
    el.className = 'st-word';
    this.layer.append(el);
    return { el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, a: 1, ta: 1, delay: 0, leaving: false, awake: true, px: NaN, py: NaN, pa: NaN };
  }

  private release(w: Word): void {
    w.el.style.display = 'none';
    this.pool.push(w);
  }

  /** Same words, new places: each chases its target, the ripple staggered by distance moved. */
  retarget(targets: Target[], ripple = 0.0004): void {
    // A column narrower than a word splits it, so the word count can change: start the words afresh.
    if (targets.length !== this.live.length) {
      this.replace(targets, 0);
      return;
    }
    targets.forEach((t, i) => {
      const w = this.live[i];
      if (!w) return;
      w.delay = Math.min(0.18, Math.hypot(t.x - w.tx, t.y - w.ty) * ripple);
      w.tx = t.x;
      w.ty = t.y;
      w.awake = true;
    });
  }

  /** Current words fall away and fade; the new ones spring up from below. */
  replace(targets: Target[], fromBelow: number): void {
    for (const w of this.live) {
      w.leaving = true;
      w.ta = 0;
      w.awake = true;
      w.vy = 60 + Math.random() * 120;
      w.vx = (Math.random() - 0.5) * 60;
      this.leaving.push(w);
    }
    this.live = targets.map((t, i) => {
      const w = this.take();
      w.el.textContent = t.text;
      w.tx = t.x;
      w.ty = t.y;
      w.x = t.x + (Math.random() - 0.5) * 24;
      w.y = t.y + fromBelow + Math.random() * 40;
      w.vx = w.vy = 0;
      w.a = 0;
      w.ta = 1;
      w.leaving = false;
      w.delay = 0.25 + i * 0.012;
      w.awake = true;
      w.px = w.py = w.pa = NaN;
      return w;
    });
  }

  setPointer(p: { x: number; y: number } | null): void {
    this.pointer = p;
    for (const w of this.live) w.awake = true;
  }

  /** Advances by `dt` seconds; true while any word is still moving. */
  step(dt: number): boolean {
    let busy = false;
    const p = this.pointer;
    for (const w of this.live) {
      if (w.delay > 0) {
        w.delay -= dt;
        busy = true;
        this.paint(w);
        continue;
      }
      if (!w.awake) continue;
      let tx = w.tx;
      let ty = w.ty;
      if (p) {
        // The word's centre is about where its target plus half a word sits; the box's own origin is close enough.
        const dx = tx + this.half.x - p.x;
        const dy = ty + this.half.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < this.radius && d > 0.01) {
          const f = (1 - d / this.radius) ** 2 * PUSH;
          tx += (dx / d) * f;
          ty += (dy / d) * f;
        }
      }
      w.vx += ((tx - w.x) * K - w.vx * C) * dt;
      w.vy += ((ty - w.y) * K - w.vy * C) * dt;
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      w.a += (1 - Math.exp(-dt * 7)) * (w.ta - w.a);
      const rest =
        Math.abs(tx - w.x) < 0.04 && Math.abs(ty - w.y) < 0.04 && Math.abs(w.vx) + Math.abs(w.vy) < 0.1 && Math.abs(w.ta - w.a) < 0.01;
      if (rest) {
        w.x = tx;
        w.y = ty;
        w.vx = w.vy = 0;
        w.a = w.ta;
        w.awake = false;
      } else busy = true;
      this.paint(w);
    }
    for (let i = this.leaving.length - 1; i >= 0; i--) {
      const w = this.leaving[i]!;
      w.vy += this.gravity * dt;
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      w.a += (0 - w.a) * (1 - Math.exp(-dt * 5));
      this.paint(w);
      if (w.a < 0.02) {
        this.leaving.splice(i, 1);
        this.release(w);
      } else busy = true;
    }
    return busy;
  }

  private paint(w: Word): void {
    const x = Math.round(w.x * 10) / 10;
    const y = Math.round(w.y * 10) / 10;
    const a = Math.round(w.a * 100) / 100;
    if (x !== w.px || y !== w.py) {
      w.el.style.transform = `translate(${x}px, ${y}px)`;
      w.px = x;
      w.py = y;
    }
    if (a !== w.pa) {
      w.el.style.opacity = String(a);
      w.pa = a;
    }
  }

  dispose(): void {
    for (const w of [...this.live, ...this.leaving, ...this.pool]) w.el.remove();
    this.live = [];
    this.leaving = [];
    this.pool = [];
  }
}
