// Paper Toss outcomes: what the ball does once the physics tween is killed (in, off the rim, or a miss)
import { gsap } from 'gsap';
import { CustomBounce } from 'gsap/CustomBounce';
import { CustomEase } from 'gsap/CustomEase';
import { CustomWiggle } from 'gsap/CustomWiggle';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { PhysicsPropsPlugin } from 'gsap/PhysicsPropsPlugin';
import type { Live } from '../../shared/live.ts';
import { BALL_R, BIN_H, project, type Geo, type Pos } from './physics.ts';
import type { Scene } from './scene.ts';

gsap.registerPlugin(MotionPathPlugin, PhysicsPropsPlugin, CustomEase, CustomBounce, CustomWiggle);

// Eases are registered page-wide by id, so the ids carry the slug, and the eases are used directly
const SHAKE = CustomWiggle.create('paper-toss-shake', { wiggles: 9, type: 'easeOut' });
const CLANG = CustomWiggle.create('paper-toss-clang', { wiggles: 5, type: 'easeOut' });
const RIM_BOUNCE = CustomBounce.create('paper-toss-rim', { strength: 0.45 });
const HOP = CustomBounce.create('paper-toss-hop', { strength: 0.4, endAtStart: true });

export interface Env {
  geo: Geo;
  scene: Scene;
  live: Live;
  p: Pos; // the ball in the world; render() draws it
  binX: number;
  binZ: number;
  render(): void;
  /** The ball went in: count the point. */
  scored(): void;
  /** The ball is out for good: a rim hit or a miss. */
  lost(kind: 'rim' | 'short' | 'long' | 'wide'): void;
  /** The ball has faded: bring the next one. */
  next(): void;
}

const bins = (env: Env): SVGGElement[] => [env.scene.bin.back, env.scene.bin.front];

/** In: kill nothing here (the caller already did); drop along a curve into the basket, the bin shakes. */
export function playIn(env: Env, at: Pos): gsap.core.Timeline {
  const { geo, scene, binX, binZ } = env;
  const lerp = (f: number, y: number): ReturnType<typeof project> =>
    project(geo, binX + (at.x - binX) * f, y, binZ + (at.z - binZ) * f);
  const a = lerp(1, BIN_H);
  const b = lerp(0.5, BIN_H * 0.5);
  const c = lerp(0.25, BALL_R + 0.05);
  scene.setLayer('mid'); // behind the front lip and its wires, in front of the back of the basket
  const el = scene.ball.ball;
  return env.live.add(
    gsap
      .timeline({ onComplete: env.next })
      .to(scene.shadow, { opacity: 0, duration: 0.15 }, 0)
      .to(
        el,
        {
          motionPath: { path: [{ x: a.sx, y: a.sy }, { x: b.sx, y: b.sy }, { x: c.sx, y: c.sy }], curviness: 1.2 },
          duration: 0.4,
          ease: 'power2.in',
        },
        0,
      )
      .to(scene.ball.spin, { rotation: '+=140', duration: 0.4, ease: 'none' }, 0)
      .add(env.scored, 0.34)
      .to(bins(env), { rotation: 5, duration: 0.9, ease: SHAKE, overwrite: 'auto' }, 0.34)
      .to(el, { opacity: 0, duration: 0.35, ease: 'power1.in' }, 1.0),
  );
}

/** Rim: pop up, bounce away from the rim's centre and settle on the floor on a CustomBounce. */
export function playRim(env: Env, at: Pos): gsap.core.Timeline {
  const { p, scene } = env;
  const dx = at.x - env.binX;
  const dz = at.z - env.binZ;
  const len = Math.hypot(dx, dz) || 1;
  const ux = dx / len + (Math.random() - 0.5) * 0.3;
  const uz = dz / len;
  p.x = at.x;
  p.y = at.y;
  p.z = at.z;
  env.lost('rim');
  return env.live.add(
    gsap
      .timeline({ onUpdate: env.render, onComplete: env.next })
      .to(bins(env), { rotation: 1.8, duration: 0.6, ease: CLANG, overwrite: 'auto' }, 0)
      .to(p, { y: at.y + 0.35, duration: 0.16, ease: 'power2.out' }, 0)
      .to(p, { y: BALL_R, duration: 1.0, ease: RIM_BOUNCE }, 0.16)
      .to(p, { x: at.x + ux * 0.9, z: at.z + uz * 1.1, duration: 1.16, ease: 'power2.out' }, 0)
      .to(scene.ball.spin, { rotation: '+=520', duration: 1.16, ease: 'power2.out' }, 0)
      .to(scene.ball.ball, { opacity: 0, duration: 0.4 }, 1.4),
  );
}

/** Miss: it lands, hops on a small CustomBounce and rolls out under friction (a second PhysicsProps tween). */
export function playMiss(env: Env, at: Pos, vx: number, vz: number): gsap.core.Timeline {
  const { p, scene } = env;
  p.x = at.x;
  p.y = BALL_R;
  p.z = at.z;
  const dz = at.z - env.binZ;
  env.lost(Math.abs(dz) < 0.9 ? 'wide' : dz < 0 ? 'short' : 'long');
  return env.live.add(
    gsap
      .timeline({ onUpdate: env.render, onComplete: env.next })
      .to(p, { y: BALL_R + 0.3, duration: 0.8, ease: HOP }, 0)
      .to(
        p,
        {
          duration: 1.1,
          ease: 'none',
          physicsProps: { x: { velocity: vx * 0.45, friction: 0.07 }, z: { velocity: vz * 0.4, friction: 0.07 } },
        },
        0,
      )
      .to(scene.ball.spin, { rotation: '+=460', duration: 1.1, ease: 'power2.out' }, 0)
      .to(scene.ball.ball, { opacity: 0, duration: 0.4 }, 1.3),
  );
}
