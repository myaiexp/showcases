// Paper Toss game: rounds, the flick (Draggable + InertiaPlugin tracking) and the PhysicsProps flight
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import type { Live } from '../../shared/live.ts';
import type { Hud } from './hud.ts';
import { playIn, playMiss, playRim, type Env } from './outcomes.ts';
import { BALL_R, BIN_R, G, judge, launch, solveFlick, type Launch, type Verdict } from './physics.ts';
import { createRig } from './rig.ts';
import type { Scene } from './scene.ts';

gsap.registerPlugin(Draggable, InertiaPlugin);

export type GhostKind = 'in' | 'rim' | 'short' | 'long';

export interface Game {
  resize(w: number, h: number): void;
  reset(): void;
  /** Space: a straight throw of medium strength. */
  keyThrow(): void;
  ghost(kind: GhostKind): void;
  destroy(): void;
}

interface Opts {
  scene: Scene;
  hud: Hud;
  live: Live;
  ctx: gsap.Context;
  interactive: boolean;
}

const rand = (a: number, b: number): number => a + Math.random() * (b - a);

export function createGame(o: Opts): Game {
  const { scene, hud, live } = o;
  const ball = scene.ball.ball;
  const rig = createRig(scene, live, o.ctx);
  const p = rig.p;
  const prev = { ...p };
  let state: 'busy' | 'ready' | 'flight' = 'busy';
  let score = 0;
  let streak = 0;
  let best = 0;
  let phys: gsap.core.Tween | null = null;
  let lc: Launch | null = null;
  let back: gsap.core.Tween | null = null;
  let drag: Draggable | null = null;
  let thrown = false;

  const draw = (): void => rig.render(state === 'flight');

  function newRound(first = false): void {
    let z = first ? 3.6 : rig.binZ;
    while (!first && Math.abs(z - rig.binZ) < 0.6) z = rand(2.7, 5.0);
    rig.binZ = z;
    rig.wind = first || Math.random() < 0.25 ? 0 : (Math.random() < 0.5 ? -1 : 1) * rand(0.35, 1.3);
    rig.placeBin(first ? 0 : 0.7);
    rig.placeFan();
    hud.setWind(rig.wind);
    if (!first) live.add(gsap.fromTo(scene.fan.root, { opacity: 0.2 }, { opacity: 1, duration: 0.5 }));
  }

  function respawn(): void {
    p.x = 0;
    p.y = BALL_R;
    p.z = 0;
    Object.assign(prev, p);
    scene.setLayer('front');
    gsap.set(ball, { opacity: 1 });
    gsap.set(scene.shadow, { opacity: 1 });
    gsap.set(scene.ball.spin, { rotation: 0 });
    state = 'ready';
    draw();
    live.add(gsap.fromTo(ball, { scale: 0 }, { scale: rig.restScale(), duration: 0.45, ease: 'back.out(2.2)', overwrite: 'auto', onComplete: () => drag?.update() }));
    drag?.enable();
    if (o.interactive && !thrown) hud.hint('Flick the ball up toward the bin');
  }

  const env: Env = {
    get geo() {
      return rig.geo;
    },
    scene,
    live,
    p,
    binX: 0,
    get binZ() {
      return rig.binZ;
    },
    render: draw,
    scored() {
      streak += 1;
      const pts = 10 + 5 * Math.min(streak - 1, 6);
      score += pts;
      best = Math.max(best, score);
      hud.count('score', score);
      hud.count('streak', streak);
      hud.count('best', best);
      hud.flash('score');
      hud.toast(streak > 1 ? `Swish x${streak}  +${pts}` : `Swish  +${pts}`, 'in');
    },
    lost(kind) {
      streak = 0;
      hud.count('streak', 0);
      const words = { rim: 'Off the rim', wide: 'Wide', short: 'Short', long: 'Too long' };
      hud.toast(words[kind], kind === 'rim' ? 'rim' : 'miss');
    },
    next() {
      rig.fadeTrail();
      newRound();
      respawn();
    },
  };

  function resolve(v: Verdict): void {
    const t = phys?.time() ?? 0;
    const l = lc;
    phys?.kill(); // the flight stops before the outcome's own animation starts
    phys = null;
    state = 'busy';
    if (v.kind === 'in') playIn(env, v);
    else if (v.kind === 'rim') playRim(env, v);
    else playMiss(env, v, l ? l.vx + l.ax * t : 0, l ? l.vz : 0);
  }

  function step(): void {
    const v = judge(prev, p, 0, rig.binZ);
    if (v) {
      resolve(v);
      return;
    }
    Object.assign(prev, p);
    rig.setSpin((phys?.time() ?? 0) * 520);
    draw();
  }

  function throwBall(vn: number, vxn: number, x0: number, y0: number): void {
    if (state !== 'ready') return;
    state = 'flight';
    drag?.disable();
    hud.hideHint();
    thrown = true;
    back?.kill();
    p.x = x0;
    p.y = y0;
    p.z = 0;
    Object.assign(prev, p);
    lc = launch(vn, vxn, rig.wind);
    // x gets the wind as its acceleration, y gets gravity, z only its initial speed
    phys = live.add(
      gsap.to(p, {
        duration: 3,
        ease: 'none',
        physicsProps: {
          x: { velocity: lc.vx, acceleration: lc.ax },
          y: { velocity: lc.vy, acceleration: -G },
          z: { velocity: lc.vz },
        },
        onUpdate: step,
        onComplete: () => resolve({ kind: 'floor', x: p.x, y: BALL_R, z: p.z }),
      }),
    );
  }

  function release(): void {
    if (state !== 'ready') return;
    const { geo } = rig;
    const bx = gsap.getProperty(ball, 'x') as number;
    const by = gsap.getProperty(ball, 'y') as number;
    const vn = -InertiaPlugin.getVelocity(ball, 'y') / geo.h; // stage heights per second
    const vxn = InertiaPlugin.getVelocity(ball, 'x') / geo.h;
    if (vn < 0.4 || by > rig.restY() + 6) {
      // Not a throw: it rolls back to where it started
      back = live.add(
        gsap.to(ball, { x: rig.restX(), y: rig.restY(), scale: rig.restScale(), duration: 0.45, ease: 'back.out(1.5)', overwrite: 'auto', onComplete: () => drag?.update() }),
      );
      return;
    }
    const lift = Math.min(0.9, Math.max(0, (rig.restY() - by) / geo.px) * 0.5);
    throwBall(vn, vxn, (bx - geo.cx) / geo.px, BALL_R + lift);
  }

  if (o.interactive) {
    InertiaPlugin.track(ball, 'x,y');
    o.ctx.add(() => {
      drag = Draggable.create(ball, {
        type: 'x,y',
        bounds: { minX: 0, maxX: rig.geo.w, minY: 0, maxY: rig.geo.h },
        onPress() {
          if (state !== 'ready') return;
          back?.kill();
          live.add(gsap.to(ball, { scale: rig.restScale() * 1.18, duration: 0.15, overwrite: 'auto' }));
          hud.hideHint();
        },
        onRelease: release,
      })[0]!;
    });
  }
  newRound(true);
  respawn();

  return {
    resize(w, h) {
      rig.resize(w, h);
      drag?.applyBounds({ minX: 0, maxX: w, minY: 0, maxY: h });
      if (state === 'ready') {
        draw();
        gsap.set(ball, { scale: rig.restScale() });
        drag?.update();
      }
    },
    reset() {
      live.kill();
      phys = null;
      gsap.set([scene.bin.back, scene.bin.front], { rotation: 0 });
      score = 0;
      streak = 0;
      hud.count('score', 0);
      hud.count('streak', 0);
      rig.fadeTrail();
      newRound();
      respawn();
    },
    keyThrow() {
      throwBall(2.3, 0, 0, BALL_R + 0.1);
    },
    ghost(kind) {
      if (state !== 'ready') return;
      const aim: Record<GhostKind, [number, number]> = { in: [0, 0], rim: [0.3, BIN_R + 0.04], short: [0, -1.5], long: [0.1, 1.6] };
      const [dx, dz] = aim[kind];
      const y0 = BALL_R + 0.3;
      const f = solveFlick(rig.binZ, dx + rand(-0.08, 0.08), dz, rig.wind, { x: 0, y: y0, z: 0 });
      state = 'busy';
      // A short wind-up, then the same throw a hand would make
      live.add(
        gsap.to(p, {
          y: y0,
          duration: 0.28,
          ease: 'power2.out',
          onUpdate: draw,
          onComplete: () => {
            state = 'ready';
            throwBall(f.vn, f.vxn, 0, y0);
          },
        }),
      );
    },
    destroy() {
      phys?.kill();
      InertiaPlugin.untrack(ball, 'x,y');
    },
  };
}
