// Paper Toss rig: draws the world onto the stage (ball, shadow, trail, bin, fan, wind) and owns the looping tweens
import { gsap } from 'gsap';
import type { Live } from '../../shared/live.ts';
import { paintBackdrop } from './art.ts';
import { ART, BALL_R, BIN_R, makeGeo, project, type Geo, type Pos } from './physics.ts';
import { TRAIL_DOTS, type LayerName, type Scene } from './scene.ts';

export interface Rig {
  geo: Geo;
  p: Pos; // the ball in the world
  binZ: number;
  wind: number;
  render(flying: boolean): void;
  setSpin(deg: number): void;
  resize(w: number, h: number): void;
  placeBin(duration: number): void;
  placeFan(): void;
  restX(): number;
  restY(): number;
  restScale(): number;
  fadeTrail(): void;
}

export function createRig(scene: Scene, live: Live, ctx: gsap.Context): Rig {
  const ball = scene.ball.ball;
  // GSAP measures an SVG element's pixel origin from its bounding box's corner, so each element's
  // local (0, 0) is -bbox.x, -bbox.y: the art is drawn around that point and must scale and spin about it
  const parts: SVGGraphicsElement[] = [ball, scene.ball.spin, scene.shadow, scene.bin.back, scene.bin.front, scene.fan.root, scene.fan.blades, scene.fan.streamers, ...scene.fan.ribbons];
  for (const e of parts) {
    const b = e.getBBox();
    gsap.set(e, { transformOrigin: `${-b.x}px ${-b.y}px` });
  }
  const setX = gsap.quickSetter(ball, 'x', 'px') as (v: number) => void;
  const setY = gsap.quickSetter(ball, 'y', 'px') as (v: number) => void;
  const setS = gsap.quickSetter(ball, 'scale') as (v: number) => void;
  const setSpin = gsap.quickSetter(scene.ball.spin, 'rotation') as (v: number) => void;
  const shX = gsap.quickSetter(scene.shadow, 'x', 'px') as (v: number) => void;
  const shY = gsap.quickSetter(scene.shadow, 'y', 'px') as (v: number) => void;
  const shS = gsap.quickSetter(scene.shadow, 'scale') as (v: number) => void;

  // The long-lived loops belong to the context: the fan's blades, its streamers' flutter, the wisps
  let spinner!: gsap.core.Tween;
  let wispTweens: gsap.core.Tween[] = [];
  ctx.add(() => {
    spinner = gsap.to(scene.fan.blades, { rotation: 360, duration: 0.55, ease: 'none', repeat: -1 });
    gsap.to(scene.fan.ribbons, { rotation: -9, duration: 0.33, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.09 });
    wispTweens = scene.wisps.map((w, i) =>
      gsap.fromTo(w, { x: -140 }, { x: 1140, duration: 4.2 + i * 0.7, ease: 'none', repeat: -1 }).progress(i / scene.wisps.length),
    );
  });

  let tick = 0;
  const layerFor = (z: number): LayerName => (z < rig.binZ - BIN_R * 0.9 ? 'front' : z > rig.binZ + BIN_R * 1.15 ? 'behind' : 'mid');

  const rig: Rig = {
    geo: makeGeo(560, 320),
    p: { x: 0, y: BALL_R, z: 0 },
    binZ: 3.6,
    wind: 0,
    setSpin,
    render(flying) {
      const { geo, p } = rig;
      const q = project(geo, p.x, p.y, p.z);
      const sc = (q.s * geo.px) / ART;
      setX(q.sx);
      setY(q.sy);
      setS(sc);
      scene.setLayer(layerFor(p.z));
      const g = project(geo, p.x, 0, p.z);
      shX(g.sx);
      shY(g.sy);
      shS(((g.s * geo.px) / ART) * Math.max(0.45, 1.1 - p.y * 0.15));
      if (flying && (tick++ & 1) === 0) {
        // A pooled trail: a few dots take the ball's recent positions in turn
        const d = scene.trail[(tick >> 1) % TRAIL_DOTS]!;
        d.setAttribute('cx', q.sx.toFixed(1));
        d.setAttribute('cy', q.sy.toFixed(1));
        d.setAttribute('r', (sc * 5).toFixed(1));
        d.style.opacity = '0.55'; // the same channel fadeTrail tweens
      }
    },
    resize(w, h) {
      rig.geo = makeGeo(w, h);
      scene.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      paintBackdrop(scene.backdrop, rig.geo);
      gsap.set(scene.wisps, { y: (i: number) => h * [0.3, 0.46, 0.58, 0.7, 0.82][i]!, scaleX: 1000 / w });
      rig.placeBin(0);
      rig.placeFan();
    },
    placeBin(duration) {
      const q = project(rig.geo, 0, 0, rig.binZ);
      live.add(
        gsap.to([scene.bin.back, scene.bin.front], { x: q.sx, y: q.sy, scale: (q.s * rig.geo.px) / ART, duration, ease: 'power3.inOut', overwrite: 'auto' }),
      );
    },
    placeFan() {
      const { geo, wind } = rig;
      const side = wind >= 0 ? 1 : -1;
      const a = Math.abs(wind);
      const q = project(geo, 0, 0, 2.6);
      const sc = (q.s * geo.px) / ART;
      gsap.set(scene.fan.root, { x: side > 0 ? geo.w * 0.1 : geo.w * 0.9, y: q.sy, scaleX: side * sc, scaleY: sc });
      scene.wispG.setAttribute('transform', side > 0 ? `scale(${geo.w / 1000} 1)` : `translate(${geo.w} 0) scale(${-geo.w / 1000} 1)`);
      scene.wispG.setAttribute('opacity', a < 0.05 ? '0' : '1');
      // The fan's spin and the wisps' drift follow the wind through their timeScale
      live.add(gsap.to(scene.fan.streamers, { scaleX: 0.35 + (a / 1.3) * 0.75, duration: 0.6, ease: 'power2.out', overwrite: 'auto' }));
      live.add(gsap.to(spinner, { timeScale: 0.25 + a * 2.6, duration: 0.9, ease: 'power2.out', overwrite: 'auto' }));
      for (const t of wispTweens) live.add(gsap.to(t, { timeScale: 0.2 + a * 1.6, duration: 0.9, overwrite: 'auto' }));
    },
    restX: () => rig.geo.cx,
    restY: () => rig.geo.baseY - BALL_R * rig.geo.px,
    restScale: () => rig.geo.px / ART,
    fadeTrail() {
      for (const d of scene.trail) live.add(gsap.to(d, { opacity: 0, duration: 0.5, overwrite: 'auto' }));
    },
  };
  return rig;
}
