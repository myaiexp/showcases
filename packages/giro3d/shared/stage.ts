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
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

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

export interface Stage extends Lifecycle, Omit<BoundControls, 'button'> {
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

  const { root: frame } = createScene(el, { preview, height: opts.height ?? 460 });
  frame.style.background = '#030508';
  const root = document.createElement('div');
  root.style.cssText = 'position:absolute;inset:0;touch-action:none';
  frame.append(root);
  const { box, bar, say } = createChrome(el, frame, { preview, caption: 'readout', oneLine: true, hint: opts.hint });
  box.className = 'gi-box';
  const bound = boundControls(bar, life.signal);

  // Two lists, the instances' created first so it frees last: after every other cleanup, and after
  // everything else they own.
  const instances = createOwnership<Instance>(
    life,
    (instance) => {
      // Instance.dispose() calls renderer.dispose(), which keeps the context alive; a page of
      // cards would hit the browser's cap on live WebGL contexts.
      const renderer = instance.renderer;
      instance.dispose();
      renderer.forceContextLoss();
    },
    () => box.remove(),
  );
  const owned = createOwnership<Freeable>(life, free);

  const stage: Stage = {
    ...life,
    ...bound,
    get disposed() {
      return life.disposed;
    },
    root,
    box,
    bar,
    preview,
    own(thing) {
      if (isInstance(thing)) instances.own(thing);
      else owned.own(thing);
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
    say,
    button: (label, onClick) => bound.button(label, { onClick }),
  };
  return stage;
}
