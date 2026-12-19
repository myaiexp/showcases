// Moth table bodies on the Matter modules: walls, bumpers, hinged flippers
import {
  ARCH,
  BALL_R,
  BUMPERS,
  BUMPER_CORE,
  BUMPER_RING,
  DIVIDER_X,
  FLIPPERS,
  FLIPPER_LEN,
  GUIDES,
  H,
  LANES,
  LANE_POSTS,
  LANE_TOP_Y,
  LOCK,
  POSTS,
  SLINGS,
  SPINNER,
  TARGETS,
  TUNE,
  W,
  type FlipperSpec,
} from './geometry.ts';

/** The Matter modules the scene has as `scene.matter.*`, or Matter itself in a node check. */
export interface Mods {
  bodies: MatterJS.BodiesFactory;
  body: MatterJS.BodyFactory;
  constraint: MatterJS.ConstraintFactory;
}
export interface WorldLike {
  add(obj: MatterJS.BodyType | MatterJS.ConstraintType): unknown;
}

export interface Flipper {
  spec: FlipperSpec;
  body: MatterJS.BodyType;
}

export interface Table {
  flippers: Flipper[];
  targets: MatterJS.BodyType[];
  spinner: MatterJS.BodyType;
  lock: MatterJS.BodyType;
  drain: MatterJS.BodyType;
  /** Balls the pool holds, all parked off the table until served. */
  balls: MatterJS.BodyType[];
}

export const CAT = { wall: 0x0001, ball: 0x0002, off: 0x0004 };
export const PARKED = { x: -200, y: -200 };

export function buildTable(m: Mods, world: WorldLike, ballCount: number): Table {
  const { bodies: B, body: Body } = m;
  const add = (b: MatterJS.BodyType): MatterJS.BodyType => {
    world.add(b);
    return b;
  };
  const solid = { isStatic: true, restitution: 0.35, friction: 0.04, label: 'wall' };
  /** A static bar from (x1,y1) to (x2,y2), as thick as `t`, a little longer at both ends. */
  const bar = (x1: number, y1: number, x2: number, y2: number, t: number, o: MatterJS.IBodyDefinition = solid): MatterJS.BodyType => {
    const len = Math.hypot(x2 - x1, y2 - y1) + t;
    return add(B.rectangle((x1 + x2) / 2, (y1 + y2) / 2, len, t, { ...solid, ...o, angle: Math.atan2(y2 - y1, x2 - x1) }));
  };

  // Side walls, the plunger lane's divider and floor, and the bottom of the world under the drain.
  add(B.rectangle(-10, H / 2, 20, H + 200, solid));
  add(B.rectangle(W + 10, H / 2, 20, H + 200, solid));
  add(B.rectangle(DIVIDER_X, (LANE_TOP_Y + 706) / 2, 8, 706 - LANE_TOP_Y, solid));
  add(B.rectangle(346, 712, 34, 12, solid));
  // The arch: short thick segments around a half circle.
  const SEG = 22;
  const out = ARCH.r + 9;
  for (let i = 0; i < SEG; i++) {
    const a0 = Math.PI + (Math.PI * i) / SEG;
    const a1 = Math.PI + (Math.PI * (i + 1)) / SEG;
    bar(ARCH.cx + out * Math.cos(a0), ARCH.cy + out * Math.sin(a0), ARCH.cx + out * Math.cos(a1), ARCH.cy + out * Math.sin(a1), 18);
  }
  for (const g of GUIDES) bar(g[0], g[1], g[2], g[3], 14);
  // A wedge over the drop targets, so a ball never comes to rest on the top one.
  bar(0, 242, 22, 262, 8);
  for (const p of LANE_POSTS) add(B.circle(p.x, p.y, 4, { ...solid, restitution: 0.5 }));
  for (const p of POSTS) add(B.circle(p.x, p.y, 7, { ...solid, restitution: 0.6, label: 'post' }));

  // Pop bumpers: a solid core that bounces, inside a sensor ring that kicks.
  BUMPERS.forEach((p, i) => {
    add(B.circle(p.x, p.y, BUMPER_CORE, { ...solid, restitution: 0.7, label: 'core' }));
    add(B.circle(p.x, p.y, BUMPER_RING, { isStatic: true, isSensor: true, label: `bumper:${i}` }));
  });
  SLINGS.forEach((s, i) => {
    const v = s.pts.map(([x, y]) => ({ x, y }));
    const cx = (v[0]!.x + v[1]!.x + v[2]!.x) / 3;
    const cy = (v[0]!.y + v[1]!.y + v[2]!.y) / 3;
    const tri = B.fromVertices(cx, cy, [v], { ...solid, restitution: 0.5, label: `sling:${i}` });
    if (tri) add(tri);
  });
  const targets = TARGETS.map((t, i) => add(B.rectangle(t.x, t.y, t.w, t.h, { ...solid, restitution: 0.3, label: `target:${i}` })));
  const spinner = add(B.rectangle(SPINNER.x, SPINNER.y, SPINNER.w, 12, { isStatic: true, isSensor: true, label: 'spinner' }));
  const lock = add(B.circle(LOCK.x, LOCK.y, LOCK.r, { isStatic: true, isSensor: true, label: 'lock' }));
  const drain = add(B.rectangle(W / 2, H + 40, W + 60, 40, { isStatic: true, isSensor: true, label: 'drain' }));
  LANES.forEach((p, i) => add(B.rectangle(p.x, p.y, 30, 10, { isStatic: true, isSensor: true, label: `lane:${i}` })));

  const flippers = FLIPPERS.map((spec) => makeFlipper(m, world, spec));
  const balls: MatterJS.BodyType[] = [];
  for (let i = 0; i < ballCount; i++) {
    const ball = B.circle(PARKED.x, PARKED.y - i * 30, BALL_R, {
      label: `ball:${i}`,
      restitution: TUNE.ballRestitution,
      friction: 0.02,
      frictionAir: 0.0006,
      density: 0.0016,
      slop: 0.02,
      collisionFilter: { category: CAT.off, mask: 0, group: 0 },
    });
    Body.setStatic(ball, true);
    balls.push(add(ball));
  }
  return { flippers, targets, spinner, lock, drain, balls };
}

/** A flipper: a stem and two end caps as one compound body, pinned at its pivot by a hinge. */
function makeFlipper(m: Mods, world: WorldLike, spec: FlipperSpec): Flipper {
  const { bodies: B, body: Body } = m;
  const { px, py } = spec;
  const parts = [
    B.rectangle(px + FLIPPER_LEN / 2, py, FLIPPER_LEN, 13),
    B.circle(px, py, 9),
    B.circle(px + FLIPPER_LEN, py, 5),
  ];
  const body = Body.create({
    parts,
    label: 'flipper',
    restitution: 0.15,
    friction: 0.2,
    frictionAir: 0,
    ignoreGravity: true,
    collisionFilter: { category: CAT.wall, mask: CAT.ball, group: 0 },
  });
  Body.setMass(body, 14);
  // Swing it to its resting angle about the pivot.
  const c = Math.cos(spec.rest);
  const sn = Math.sin(spec.rest);
  const rx = body.position.x - px;
  const ry = body.position.y - py;
  Body.setAngle(body, spec.rest);
  Body.setPosition(body, { x: px + rx * c - ry * sn, y: py + rx * sn + ry * c });
  world.add(body);
  world.add(
    m.constraint.create({
      pointA: { x: px, y: py },
      bodyB: body,
      pointB: { x: px - body.position.x, y: py - body.position.y },
      stiffness: 1,
      length: 0,
    }),
  );
  return { spec, body };
}

/**
 * Drives a flipper toward its raised or resting angle, rotating the whole body about its pivot
 * so the hinge has nothing to fight. Called before every physics step.
 */
export function driveFlipper(m: Mods, f: Flipper, raised: boolean): void {
  const { body, spec } = f;
  const target = raised ? spec.up : spec.rest;
  const frames = Math.max(0.001, body.deltaTime / 16.666);
  const step = Math.max(-TUNE.flipSpeed * frames, Math.min(TUNE.flipSpeed * frames, target - body.angle));
  const rx = body.position.x - spec.px;
  const ry = body.position.y - spec.py;
  const c = Math.cos(step);
  const s = Math.sin(step);
  m.body.setAngularVelocity(body, step / frames);
  m.body.setVelocity(body, { x: (rx * c - ry * s - rx) / frames, y: (rx * s + ry * c - ry) / frames });
}

/** Caps a ball's speed (pixels per frame) so a hard hit cannot carry it through a wall. */
export function capSpeed(m: Mods, ball: MatterJS.BodyType): void {
  const v = ball.velocity;
  const sp = Math.hypot(v.x, v.y);
  if (sp > TUNE.maxSpeed) m.body.setVelocity(ball, { x: (v.x / sp) * TUNE.maxSpeed, y: (v.y / sp) * TUNE.maxSpeed });
}

/** Throws a ball away from (cx, cy) at `speed` (a pop bumper's kick). */
export function kickAway(m: Mods, ball: MatterJS.BodyType, cx: number, cy: number, speed: number): void {
  const dx = ball.position.x - cx;
  const dy = ball.position.y - cy;
  const d = Math.hypot(dx, dy) || 1;
  m.body.setVelocity(ball, { x: (dx / d) * speed, y: (dy / d) * speed });
}
