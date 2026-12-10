// navcat stage: three.js scene, orbit camera, picking, debug helpers, cleanup
//
// Every example: `const stage = createStage(el, ctx, { ... })`, build the level with
// `stage.add(...)`, show navcat/three debug helpers with `stage.show(createNavMeshHelper(navMesh))`,
// animate in `stage.tick`, and `return stage.dispose`. Read shared/traps.md first.
import * as THREE from 'three';
import type { Vec3 } from 'navcat';
import type { DebugObject } from 'navcat/three';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import { createOrbit, type Orbit } from './orbit.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

/** The scene background, around the light clay levels. */
export const INK = 0x10141c;

type Opts<O> = Omit<O, 'label' | 'signal'>;

export interface StageOptions {
  /** Full-view canvas height in CSS px (default 440). Cards are always 200px. */
  height?: number;
  /** Camera position (default [11, 13, 11]) and the point it circles (default the origin). */
  camera?: Vec3;
  target?: Vec3;
  /** Auto-rotate speed in rad/s (default 0.1; 0 holds still). A drag in the full view stops it. */
  spin?: number;
  fov?: number;
  /** One line under the scene in the full view, such as "Click the floor to set a target". */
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
  /** Adds `obj` to the scene; its geometries and materials are freed on cleanup or `drop`. */
  add<T extends THREE.Object3D>(obj: T): T;
  /** Adds a navcat/three debug helper's object to the scene and disposes it on cleanup or `drop`. */
  show<T extends DebugObject>(helper: T): T;
  /** Removes a helper or object from the scene now and frees it. Ignores null. */
  drop(thing: DebugObject | THREE.Object3D | null | undefined): void;
  /** Calls `dispose()` on cleanup (after every onDispose callback) and returns `thing`. */
  own<T extends { dispose(): void }>(thing: T): T;
  /** Calls `fn(dt, t)` every frame before rendering, in seconds. */
  tick(fn: (dt: number, t: number) => void): void;
  /** Full view only: a click (not a drag) on `targets` calls `fn` with the world point hit. */
  pick(targets: THREE.Object3D[], fn: (point: Vec3, e: PointerEvent) => void): void;
  /** Full view only: the pointer moving over `targets` calls `fn` with the world point under it. */
  hover(targets: THREE.Object3D[], fn: (point: Vec3, e: PointerEvent) => void): void;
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

/**
 * navcat/three draws Boxes and Points primitives as InstancedMeshes with `vertexColors` on a
 * geometry that has no colour attribute, which multiplies every instance colour by black; and its
 * boxes are unlit, so a heightfield's columns read as one flat sheet. Instanced boxes get a lit
 * material (instance colours kept, faces shaded by height); other instanced meshes lose
 * vertexColors. The swapped material is freed with the helper (`drop` and cleanup free it).
 */
function legible(obj: THREE.Object3D): void {
  obj.traverse((o) => {
    if (!(o instanceof THREE.InstancedMesh) || o.geometry.getAttribute('color')) return;
    const old = o.material as THREE.MeshBasicMaterial;
    if (o.geometry instanceof THREE.BoxGeometry) {
      o.material = new THREE.MeshLambertMaterial({ transparent: old.transparent, opacity: old.opacity });
      old.dispose();
    } else if (old.vertexColors) {
      old.vertexColors = false;
      old.needsUpdate = true;
    }
  });
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'navcat', parent: ctx.signal });

  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);
  const frame = document.createElement('div');
  frame.style.cssText = `position:relative;width:100%;height:${preview ? 200 : (opts.height ?? 440)}px;flex:none;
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

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INK);
  scene.add(new THREE.HemisphereLight(0xf2efe8, 0x3a3f4a, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(6, 12, 4);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(opts.fov ?? 45, 2, 0.1, 400);
  camera.position.set(...(opts.camera ?? [11, 13, 11]));
  const orbit = createOrbit(camera, canvas, new THREE.Vector3(...(opts.target ?? [0, 0, 0])), {
    interactive: !preview,
    autoRotate: opts.spin ?? 0.1,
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

  // Registered first, so it runs last: owned things, then the scene, the renderer and the DOM.
  const owned: { dispose(): void }[] = [];
  life.onDispose(() => {
    for (const thing of owned.splice(0).reverse()) {
      try {
        thing.dispose();
      } catch (err) {
        console.error('navcat: dispose failed', err);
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
    const dt = Math.min(rawDt, 0.1);
    elapsed += dt;
    for (const fn of ticks) fn(dt, elapsed);
    orbit.update(dt);
    renderer.render(scene, camera);
  });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hit = (targets: THREE.Object3D[], e: PointerEvent): Vec3 | null => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const first = raycaster.intersectObjects(targets, true)[0];
    return first ? [first.point.x, first.point.y, first.point.z] : null;
  };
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
    add(obj) {
      scene.add(obj);
      return obj;
    },
    show(helper) {
      legible(helper.object);
      scene.add(helper.object);
      owned.push(helper);
      return helper;
    },
    drop(thing) {
      if (!thing) return;
      if (thing instanceof THREE.Object3D) {
        thing.removeFromParent();
        free(thing);
        return;
      }
      thing.object.removeFromParent();
      const i = owned.indexOf(thing);
      if (i >= 0) owned.splice(i, 1);
      thing.dispose();
      free(thing.object); // what legible() swapped in
    },
    own(thing) {
      if (life.disposed) thing.dispose();
      else owned.push(thing);
      return thing;
    },
    tick(fn) {
      ticks.push(fn);
    },
    pick(targets, fn) {
      if (preview) return;
      let down: { x: number; y: number } | null = null;
      canvas.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }), { signal });
      canvas.addEventListener(
        'pointerup',
        (e) => {
          if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
          down = null;
          const p = hit(targets, e);
          if (p) fn(p, e);
        },
        { signal },
      );
      canvas.style.cursor = 'crosshair';
    },
    hover(targets, fn) {
      if (preview) return;
      canvas.addEventListener(
        'pointermove',
        (e) => {
          if (e.buttons !== 0) return;
          const p = hit(targets, e);
          if (p) fn(p, e);
        },
        { signal },
      );
    },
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
