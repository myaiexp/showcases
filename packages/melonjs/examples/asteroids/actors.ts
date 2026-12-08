// The asteroids game's actors: rocks with polygon bodies, sensor bullets, the ship
import { type CollisionResponse, collision, Polygon, Rect, Renderable, type Renderer, Vector2d } from 'melonjs';

export const W = 480;
export const H = 270;

/** Wraps a position around the playfield edges. */
function wrap(r: Renderable): void {
  const { x, y } = r.pos;
  const nx = x < -30 ? W + 20 : x > W + 30 ? -20 : x;
  const ny = y < -30 ? H + 20 : y > H + 30 ? -20 : y;
  // Bodies are moved through the adapter, so the physics body moves with the drawing.
  if (nx !== x || ny !== y) r.parentApp.world.adapter.setPosition(r, new Vector2d(nx, ny));
}

/** A rock: a jagged polygon body that drifts, spins (drawn only) and splits when shot. */
export class Rock extends Renderable {
  outline: { x: number; y: number }[];
  spin = 0;
  hit = false;
  radius: number;
  velocity: Vector2d;
  constructor(x: number, y: number, radius: number, velocity: Vector2d) {
    super(x, y, radius * 2, radius * 2);
    this.radius = radius;
    this.velocity = velocity;
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true; // keep drifting while briefly off-screen
    this.outline = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      const d = radius * (0.75 + Math.random() * 0.25);
      return { x: radius + Math.cos(a) * d, y: radius + Math.sin(a) * d };
    });
    this.bodyDef = {
      type: 'dynamic',
      gravityScale: 0, // space: no gravity on this body
      shapes: [new Polygon(0, 0, this.outline as [Vector2d, Vector2d, Vector2d])],
      collisionType: collision.types.ENEMY_OBJECT,
      collisionMask: collision.types.PROJECTILE_OBJECT, // rocks pass through each other
    };
  }
  // Velocities have no bodyDef field: they go in onActivateEvent, once the body exists.
  override onActivateEvent(): void {
    this.parentApp.world.adapter.setVelocity(this, this.velocity);
  }
  override update(dt: number): boolean {
    this.spin += dt / 1500;
    wrap(this);
    super.update(dt);
    return true;
  }
  override draw(renderer: Renderer): void {
    const c = Math.cos(this.spin);
    const s = Math.sin(this.spin);
    const r = this.radius;
    const pts = this.outline.map((p) => ({ x: this.pos.x + r + (p.x - r) * c - (p.y - r) * s, y: this.pos.y + r + (p.x - r) * s + (p.y - r) * c }));
    renderer.setColor('#b8c4d6');
    renderer.lineWidth = 1.5;
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length]!;
      renderer.strokeLine(p.x, p.y, q.x, q.y);
    });
  }
}

/** A bullet: a small sensor body, so a hit is reported without a push. Pooled. */
export class Bullet extends Renderable {
  life = 0;
  velocity = new Vector2d();
  target: Rock | null = null;
  constructor() {
    super(0, 0, 4, 4);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;
    this.bodyDef = {
      type: 'dynamic',
      gravityScale: 0,
      isSensor: true,
      shapes: [new Rect(0, 0, 4, 4)],
      collisionType: collision.types.PROJECTILE_OBJECT,
      collisionMask: collision.types.ENEMY_OBJECT,
    };
  }
  /** The pool's reset: everything a bullet's life changes is restored here. */
  launch(x: number, y: number, angle: number): void {
    this.pos.set(x, y);
    this.velocity.set(Math.cos(angle) * 7, Math.sin(angle) * 7);
    this.life = 900;
    this.target = null;
  }
  override onActivateEvent(): void {
    this.parentApp.world.adapter.setVelocity(this, this.velocity);
  }
  // Inside the physics step: only record the hit, and act on it in update().
  onCollisionStart(_r: CollisionResponse, other: Renderable): void {
    if (other instanceof Rock && !other.hit) {
      other.hit = true;
      this.target = other;
    }
  }
  override update(dt: number): boolean {
    this.life -= dt;
    wrap(this);
    super.update(dt);
    return true;
  }
  override draw(renderer: Renderer): void {
    renderer.setColor('#ffe066');
    renderer.fillRect(this.pos.x, this.pos.y, 4, 4);
  }
}

/** The ship: no body, it is never hit. Turns, thrusts and coasts. */
export class Ship extends Renderable {
  angle = -Math.PI / 2;
  vel = new Vector2d();
  thrusting = false;
  constructor() {
    super(W / 2, H / 2, 16, 16);
    this.anchorPoint.set(0, 0); // draw() places the hull around pos itself
    this.alwaysUpdate = true;
  }
  steer(turn: number, thrust: boolean, dt: number): void {
    const s = dt / 1000;
    this.angle += turn * 4 * s;
    this.thrusting = thrust;
    if (thrust) this.vel.add(new Vector2d(Math.cos(this.angle) * 220 * s, Math.sin(this.angle) * 220 * s));
    this.vel.scale(0.985);
    this.pos.x = (this.pos.x + this.vel.x * s + W) % W;
    this.pos.y = (this.pos.y + this.vel.y * s + H) % H;
  }
  /** The point a bullet leaves from: the ship's nose. */
  get nose(): { x: number; y: number } {
    return { x: this.pos.x + Math.cos(this.angle) * 10, y: this.pos.y + Math.sin(this.angle) * 10 };
  }
  override draw(renderer: Renderer): void {
    const { x, y } = this.pos;
    const p = (a: number, d: number) => ({ x: x + Math.cos(this.angle + a) * d, y: y + Math.sin(this.angle + a) * d });
    const [n, l, r] = [p(0, 10), p(2.5, 8), p(-2.5, 8)];
    renderer.setColor('#7ef9ff');
    renderer.lineWidth = 2;
    renderer.strokeLine(n.x, n.y, l.x, l.y);
    renderer.strokeLine(l.x, l.y, r.x, r.y);
    renderer.strokeLine(r.x, r.y, n.x, n.y);
  }
}
