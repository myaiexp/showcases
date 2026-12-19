// A fixed pool of grain sparks: one pops from the scanner for every grain the player starts
const POOL = 200;

export class Sparks {
  private readonly x = new Float32Array(POOL);
  private readonly y = new Float32Array(POOL);
  private readonly vx = new Float32Array(POOL);
  private readonly vy = new Float32Array(POOL);
  private readonly life = new Float32Array(POOL);
  private readonly size = new Float32Array(POOL);
  private readonly hue = new Uint8Array(POOL);
  private next = 0;

  /** Round-robin: the oldest spark is the one overwritten when the pool is full. */
  spawn(x: number, y: number, size: number, hue: number, speed: number): void {
    const i = this.next;
    this.next = (this.next + 1) % POOL;
    this.x[i] = x;
    this.y[i] = y;
    this.vx[i] = (Math.random() - 0.5) * 26;
    this.vy[i] = -(16 + Math.random() * 34) * speed;
    this.life[i] = 1;
    this.size[i] = size;
    this.hue[i] = hue;
  }

  clear(): void {
    this.life.fill(0);
  }

  /** Moves every live spark and draws it with additive light; `colors[hue]` is its CSS colour. */
  draw(ctx: CanvasRenderingContext2D, dt: number, colors: readonly string[], glow: number): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < POOL; i++) {
      const life = this.life[i]!;
      if (life <= 0) continue;
      this.life[i] = life - dt * 1.3;
      this.x[i] = this.x[i]! + this.vx[i]! * dt;
      this.y[i] = this.y[i]! + this.vy[i]! * dt;
      this.vy[i] = this.vy[i]! * (1 - dt * 0.9);
      ctx.globalAlpha = Math.min(1, life * (0.55 + glow * 0.5));
      ctx.fillStyle = colors[this.hue[i]!]!;
      ctx.beginPath();
      ctx.arc(this.x[i]!, this.y[i]!, this.size[i]! * (0.6 + life * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
