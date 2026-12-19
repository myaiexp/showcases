// Particle Type: the Pixi v8 application, one pooled set of glow sprites, and their disposal
import { gsap } from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import * as PIXI from 'pixi.js';

gsap.registerPlugin(PixiPlugin);
// Give the plugin the PIXI library object (registerPIXI docs: needed in a bundled project)
PixiPlugin.registerPIXI(PIXI);

/** One particle. The sprite's own x/y are its home (tweened); the pointer offset lives in `ox/oy`. */
export interface Dot {
  sprite: PIXI.Sprite;
  live: boolean; // has a point in the current word
  tx: number; // target home
  ty: number;
  size: number; // target scale
  a: number; // target alpha
  ox: number; // pointer + drift offset, eased on the ticker
  oy: number;
  phase: number;
}

export interface Stage {
  app: PIXI.Application;
  /** Pixi fell back to its Canvas2D renderer (no WebGL): fewer sprites, few tints, no filter. */
  canvas: boolean;
  world: PIXI.Container;
  dots: Dot[];
  sprites: PIXI.Sprite[];
  resize(w: number, h: number): void;
  /** Grows or trims the pool to `n` sprites (on a resize that changes the stage area). */
  setCount(n: number): void;
  destroy(): void;
}

/** About 2500 particles on a 1166x650 stage, 1200 at 560x320, 900 on a phone. */
export function particleCount(w: number, h: number, canvas = false): number {
  const n = Math.min(3000, Math.max(600, 1200 * Math.pow((w * h) / (560 * 320), 0.55)));
  return Math.round(canvas ? n * 0.5 : n); // Canvas2D draws every sprite on the CPU
}

function glowTexture(): PIXI.Texture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  // a bright, crisp core (about 35px across) with a short falloff
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,1)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.35)');
  grad.addColorStop(0.75, 'rgba(255,255,255,0.06)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return PIXI.Texture.from(cv);
}

/** Returns null when the mount was aborted while Pixi was starting (the app is destroyed here). */
export async function createStage(host: HTMLElement, count: number, signal: AbortSignal): Promise<Stage | null> {
  const w = Math.max(1, host.clientWidth);
  const h = Math.max(1, host.clientHeight);
  const app = new PIXI.Application();
  // autoStart off: the gsap ticker renders once per frame, after the tweens and the pointer field
  await app.init({
    width: w,
    height: h,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
    antialias: true,
    backgroundAlpha: 0,
    autoStart: false,
  });
  if (signal.aborted) {
    app.destroy(true, { children: true, texture: true, textureSource: true });
    return null;
  }
  host.append(app.canvas);
  const canvas = app.renderer.type === PIXI.RendererType.CANVAS;
  if (canvas) count = particleCount(w, h, true);

  const world = new PIXI.Container();
  world.filterArea = new PIXI.Rectangle(0, 0, w, h);
  app.stage.addChild(world);

  const tex = glowTexture();
  const dots: Dot[] = [];
  const sprites: PIXI.Sprite[] = [];
  const grow = (): void => {
    const sprite = new PIXI.Sprite(tex);
    sprite.anchor.set(0.5);
    sprite.blendMode = 'add';
    sprite.alpha = 0;
    sprite.position.set(Math.random() * host.clientWidth, Math.random() * host.clientHeight);
    sprite.scale.set(0.1);
    world.addChild(sprite);
    sprites.push(sprite);
    dots.push({ sprite, live: false, tx: sprite.x, ty: sprite.y, size: 0.1, a: 0, ox: 0, oy: 0, phase: Math.random() });
  };
  while (dots.length < count) grow();

  return {
    app,
    canvas,
    world,
    dots,
    sprites,
    resize(nw, nh) {
      app.renderer.resize(nw, nh);
      world.filterArea = new PIXI.Rectangle(0, 0, nw, nh);
    },
    setCount(n) {
      while (dots.length < n) grow();
      while (dots.length > n) {
        const d = dots.pop()!;
        sprites.pop();
        gsap.killTweensOf(d.sprite);
        d.sprite.destroy();
      }
    },
    destroy() {
      // tweens first: a tween that renders a destroyed sprite throws
      gsap.killTweensOf(sprites);
      gsap.killTweensOf(world);
      const fs = world.filters;
      world.filters = null;
      (Array.isArray(fs) ? fs : fs ? [fs] : []).forEach((f) => f.destroy());
      app.destroy(true, { children: true, texture: true, textureSource: true });
    },
  };
}
