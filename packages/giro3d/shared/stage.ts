// Giro3D stage: scene box, camera controls, card orbit, control bar and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then
// `const instance = stage.own(new Instance({ target: stage.root, crs }))`, build the scene, point
// the camera with `stage.orbit(instance, { position, target })`, and `return stage.dispose`.
// Read shared/traps.md first.
import { Vector3 } from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import type Instance from '@giro3d/giro3d/core/Instance.js';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Opts<O> = Omit<O, 'label' | 'signal'>;
type Xyz = [number, number, number];

export interface StageOptions {
  /** Full-view scene height in CSS px (default 460). Cards are always 200px. */
  height?: number;
  /** One line under the scene in the full view, such as "Click the terrain to drop a pin". */
  hint?: string;
}

export interface OrbitOptions {
  /** Camera position, in the instance's CRS. */
  position: Xyz;
  /** The point the camera looks at and turns around. */
  target: Xyz;
  /** Card turn speed (MapControls `autoRotateSpeed`, default 0.6; 0 holds still). */
  spin?: number;
  /** Keeps the camera above the horizon (default true). */
  aboveGround?: boolean;
}

/** Anything the stage frees on cleanup: `dispose()`, `destroy()`, or `detach()` (the Inspector). */
type Freeable = { dispose(): void } | { destroy(): void } | { detach(): void };

export interface Stage extends Lifecycle {
  /** The empty `<div>` a Giro3D `Instance` takes as its `target`. */
  root: HTMLDivElement;
  /** The column holding the scene, caption, hint and bar: append extra full-view panels here. */
  box: HTMLDivElement;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /**
   * Frees `thing` on cleanup (after every onDispose callback) and returns it. An `Instance` is
   * disposed last of all and loses its WebGL context, which `Instance.dispose()` never does.
   */
  own<T extends Freeable>(thing: T): T;
  /** MapControls on the instance camera; in a card it turns slowly on its own. */
  orbit(instance: Instance, o: OrbitOptions): MapControls;
  /** Calls `fn(dt, t)` every frame (seconds), then asks the instance to render. */
  tick(instance: Instance, fn: (dt: number, t: number) => void): void;
  /** Sets the caption line (at the foot of a card, under the scene in the full view). */
  say(text: string): void;
  button(label: string, onClick: () => void): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
}

function isInstance(thing: unknown): thing is Instance {
  return typeof thing === 'object' && thing !== null && 'view' in thing && 'mainLoop' in thing;
}

function free(thing: Freeable): void {
  if ('dispose' in thing) thing.dispose();
  else if ('destroy' in thing) thing.destroy();
  else thing.detach();
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'giro3d', parent: ctx.signal });

  const box = document.createElement('div');
  box.className = 'gi-box';
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);
  const frame = document.createElement('div');
  frame.style.cssText = `position:relative;width:100%;height:${preview ? 200 : (opts.height ?? 460)}px;flex:none;
    overflow:hidden;border-radius:${preview ? 0 : 8}px;background:#030508`;
  box.append(frame);
  const root = document.createElement('div');
  root.style.cssText = 'position:absolute;inset:0;touch-action:none';
  frame.append(root);

  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;font:11px/1.3 ui-monospace,monospace;color:#e6e9ef;pointer-events:none;text-shadow:0 1px 2px #000,0 0 6px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:2'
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
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:820px';
    box.append(bar);
  }

  // Registered first, so it runs last: owned things go after every other cleanup, and the
  // instances after everything else they own.
  const owned: Freeable[] = [];
  const instances: Instance[] = [];
  life.onDispose(() => {
    for (const thing of owned.reverse()) free(thing);
    for (const instance of instances.reverse()) {
      // Instance.dispose() calls renderer.dispose(), which keeps the context alive; a page of
      // cards would hit the browser's cap on live WebGL contexts.
      const renderer = instance.renderer;
      instance.dispose();
      renderer.forceContextLoss();
    }
    box.remove();
  });
  const signal = life.signal;

  const stage: Stage = {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    box,
    bar,
    preview,
    own(thing) {
      if (life.disposed) {
        if (isInstance(thing)) thing.renderer.forceContextLoss();
        free(thing);
      } else if (isInstance(thing)) instances.push(thing);
      else owned.push(thing);
      return thing;
    },
    orbit(instance, o) {
      const camera = instance.view.camera;
      camera.position.set(...o.position);
      const ctl = new MapControls(camera, instance.domElement);
      ctl.target = new Vector3(...o.target);
      ctl.enableDamping = !preview;
      ctl.dampingFactor = 0.2;
      if (o.aboveGround ?? true) ctl.maxPolarAngle = Math.PI / 2.2;
      ctl.enabled = !preview;
      ctl.update();
      instance.view.setControls(ctl);
      stage.own(ctl);
      if (preview && (o.spin ?? 0.6) !== 0) {
        ctl.autoRotate = true;
        ctl.autoRotateSpeed = o.spin ?? 0.6;
        stage.tick(instance, () => ctl.update());
      }
      instance.notifyChange(camera);
      return ctl;
    },
    tick(instance, fn) {
      life.frame((t, dt) => {
        fn(dt, t / 1000);
        instance.notifyChange(instance.view.camera);
      });
    },
    say(text) {
      caption.textContent = text;
    },
    button: (label, onClick) => (bar ? controls.button(bar, { label, onClick, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    color: (label, o) => (bar ? controls.color(bar, { ...o, label, signal }) : null),
  };
  return stage;
}
