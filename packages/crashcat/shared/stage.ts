// crashcat stage: three.js scene, orbit camera, body views, debug renderer, cleanup
//
// Every example: `const stage = createStage(el, ctx, { ... })`, create a world and bodies, give
// each body a mesh with `stage.view(world, body)`, step in `stage.tick((dt) => updateWorld(...))`,
// and `return stage.dispose`. Read shared/traps.md first.
import * as THREE from 'three';
import type { RigidBody, World } from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import type { Vec3 } from 'mathcat';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import { createLabels, type Label } from './labels.ts';
import { createOrbit, type Orbit } from './orbit.ts';
import { buildView, freeView, syncView, type View, type ViewOptions } from './views.ts';

export { STOPPED } from '@/stage/lifecycle.ts';
export type { View, ViewOptions } from './views.ts';
export type { Label } from './labels.ts';

/** The scene background. */
export const INK = 0x141821;

type Opts<O> = Omit<O, 'label' | 'signal'>;

export interface StageOptions {
  /** Full-view canvas height in CSS px (default 460). Cards are always 200px. */
  height?: number;
  /** Camera position (default [9, 7, 12]) and the point it circles (default [0, 1.5, 0]). */
  camera?: Vec3;
  target?: Vec3;
  /** Auto-rotate speed in rad/s (default 0.08; 0 holds still). A drag in the full view stops it. */
  spin?: number;
  fov?: number;
  /** One line under the scene in the full view, such as "Click to throw a ball". */
  hint?: string;
}

export interface Stage extends Lifecycle {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  orbit: Orbit;
  preview: boolean;
  /** The outer column (canvas, caption, hint, bar): append extra full-view panels here. */
  box: HTMLDivElement;
  /** Control bar under the scene, or null in a card. */
  bar: HTMLDivElement | null;
  /** Gives `body` a mesh of its shape that follows it every frame, and drops it once the body is removed. */
  view(world: World, body: RigidBody, o?: ViewOptions): View;
  /** Removes every body view now (before rebuilding a scene). */
  clearViews(): void;
  /** Adds a crashcat/three debug renderer's object to the scene and disposes it on cleanup. */
  debug(state: debugRenderer.State): debugRenderer.State;
  /** Adds `obj` to the scene; its geometries and materials are freed on cleanup or `drop`. */
  add<T extends THREE.Object3D>(obj: T): T;
  /** Removes an object from the scene now and frees it. Ignores null. */
  drop(obj: THREE.Object3D | null | undefined): void;
  /** Calls `dispose()` on cleanup (after every onDispose callback) and returns `thing`. */
  own<T extends { dispose(): void }>(thing: T): T;
  /** Calls `fn(dt, t)` every frame before the views move and the scene renders. `dt` is at most 1/30 s. */
  tick(fn: (dt: number, t: number) => void): void;
  /** The camera ray under a pointer event: origin and unit direction, in world space. */
  ray(e: PointerEvent | MouseEvent): { origin: Vec3; direction: Vec3 };
  /** Full view only: a click (not a drag) on the canvas calls `fn`. */
  click(fn: (e: PointerEvent) => void): void;
  /** A text tag over the scene at the point `at()` returns each frame (hidden while it returns null). */
  label(text: string, at: () => Vec3 | null | undefined): Label;
  /** Sets the caption line under the scene (inside the card, at its foot). */
  say(text: string): void;
  button(label: string, onClick: () => void): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
}

/** Frees the geometries and materials under `obj`. */
function free(obj: THREE.Object3D): void {
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) for (const mat of [m.material].flat()) mat.dispose();
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'crashcat', parent: ctx.signal });

  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);
  const frame = document.createElement('div');
  frame.style.cssText = `position:relative;width:100%;height:${preview ? 200 : (opts.height ?? 460)}px;flex:none;
    overflow:hidden;border-radius:${preview ? 0 : 8}px`;
  box.append(frame);
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
  frame.append(canvas);

  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;font:11px/1.3 ui-monospace,monospace;color:#e6e9ef;pointer-events:none;text-shadow:0 1px 2px #000,0 0 6px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'
    : 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);text-align:center;max-width:780px;min-height:1.4em;white-space:pre-wrap';
  if (preview) frame.append(caption);
  else box.append(caption);
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:780px';
    hint.textContent = opts.hint;
    box.append(hint);
  }
  let bar: HTMLDivElement | null = null;
  if (!preview) {
    bar = document.createElement('div');
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:800px';
    box.append(bar);
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !preview });
  renderer.setPixelRatio(preview ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(INK);
  renderer.shadowMap.enabled = !preview;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INK);
  scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x2c3140, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(7, 14, 5);
  sun.castShadow = !preview;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(opts.fov ?? 45, 2, 0.1, 500);
  camera.position.set(...(opts.camera ?? [9, 7, 12]));
  const orbit = createOrbit(camera, canvas, new THREE.Vector3(...(opts.target ?? [0, 1.5, 0])), {
    interactive: !preview,
    autoRotate: opts.spin ?? 0.08,
  });

  const resize = (): void => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const labels = createLabels(frame, camera, preview);
  const views = new Set<View>();
  // Registered first, so it runs last: views, owned things, the scene, the renderer and the DOM.
  const owned: { dispose(): void }[] = [];
  life.onDispose(() => {
    for (const v of views) freeView(v);
    views.clear();
    for (const thing of owned.splice(0).reverse()) {
      try {
        thing.dispose();
      } catch (err) {
        console.error('crashcat: dispose failed', err);
      }
    }
    free(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    box.remove();
  });
  life.signal.addEventListener('abort', () => {
    observer.disconnect();
    orbit.dispose();
  });

  const ticks: ((dt: number, t: number) => void)[] = [];
  let elapsed = 0;
  life.frame((_t, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    elapsed += dt;
    for (const fn of ticks) fn(dt, elapsed);
    for (const v of views) {
      if (!syncView(v)) {
        freeView(v);
        views.delete(v);
      }
    }
    orbit.update(dt);
    renderer.render(scene, camera);
    labels.update(canvas.clientWidth, canvas.clientHeight);
  });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const signal = life.signal;

  const stage: Stage = {
    ...life,
    get disposed() {
      return life.disposed;
    },
    canvas,
    renderer,
    scene,
    camera,
    orbit,
    preview,
    box,
    bar,
    view(world, body, o = {}) {
      const v = buildView(world, body, o, preview);
      scene.add(v.object);
      views.add(v);
      return v;
    },
    clearViews() {
      for (const v of views) freeView(v);
      views.clear();
    },
    debug(state) {
      scene.add(state.object3d);
      owned.push({
        dispose: () => {
          state.object3d.removeFromParent();
          debugRenderer.dispose(state);
        },
      });
      return state;
    },
    add(obj) {
      scene.add(obj);
      return obj;
    },
    drop(obj) {
      if (!obj) return;
      obj.removeFromParent();
      free(obj);
    },
    own(thing) {
      if (life.disposed) thing.dispose();
      else owned.push(thing);
      return thing;
    },
    tick(fn) {
      ticks.push(fn);
    },
    ray(e) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const { origin: o, direction: d } = raycaster.ray;
      return { origin: [o.x, o.y, o.z], direction: [d.x, d.y, d.z] };
    },
    click(fn) {
      if (preview) return;
      let down: { x: number; y: number } | null = null;
      canvas.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }), { signal });
      canvas.addEventListener(
        'pointerup',
        (e) => {
          if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
          down = null;
          fn(e);
        },
        { signal },
      );
      canvas.style.cursor = 'crosshair';
    },
    label: (text, at) => labels.add(text, at),
    say(text) {
      caption.textContent = text;
    },
    button: (label, onClick) => (bar ? controls.button(bar, { label, onClick, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
  };
  return stage;
}
