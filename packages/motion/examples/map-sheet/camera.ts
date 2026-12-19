// The camera: a layer you pan (drag), zoom (pinch, Ctrl-wheel, buttons) and fly along an arc
import { arc, drag, motionValue, pinch, styleEffect, transformValue, type MotionValue, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import { WORLD } from './data.ts';
import { cameraTarget, clampPan, clampZoom, MAX_ZOOM, minZoom, panBounds, soften, zoomAbout, type Inset, type Pt, type Size } from './logic.ts';

const REST = { type: 'spring', visualDuration: 0.45, bounce: 0.15 } as const;
const FLY = { type: 'spring', visualDuration: 1.15, bounce: 0.08 } as const;
/** One arc() for every flight, so a flight started mid-air continues from the old curve. */
const PATH = arc({ strength: 0.32 });
/** Seconds of release velocity a throw coasts for. */
const COAST = 0.22;
/** What a flight is called in `live`'s slot names. */
const CHANNELS = ['cam:x', 'cam:y', 'cam:z', 'cam:fly'] as const;

export interface Camera {
  /** The zoom, for pins that keep their screen size. */
  zoom: MotionValue<number>;
  /** 1 / zoom: the scale that cancels the layer's. */
  inverse: MotionValue<number>;
  /** True while a drag or pinch is moving the map, and just after: a tap that ends one is not a tap. */
  busy(): boolean;
  /** Fits the map to the view after the view's size changed. */
  fit(): void;
  /** Puts the whole map in view, centred, with no animation. */
  home(): void;
  flyTo(p: Pt, zoom: number, inset: Inset): void;
  zoomBy(factor: number): void;
  /** Starts the gestures; call inside the piece's one scopeMotion. */
  gestures(): void;
}

export function buildCamera(view: HTMLElement, layer: HTMLElement, live: Live, scope: ReturnType<typeof scopeMotion>): Camera {
  const world: Size = { w: WORLD.w, h: WORLD.h };
  const x = motionValue(0);
  const y = motionValue(0);
  const zoom = motionValue(1);
  const inverse = transformValue(() => 1 / zoom.get());
  // Bound before drag() and pinch(): the gestures move these values, and so does every animation below.
  live.onDispose(styleEffect(layer, { x, y, scale: zoom }));
  live.onDispose(() => [x, y, zoom, inverse].forEach((v) => v.destroy()));

  const size = (): Size => ({ w: view.clientWidth, h: view.clientHeight });
  const at = (): Pt => ({ x: x.get(), y: y.get() });
  let busy = false;
  let busyOff: (() => void) | undefined;
  const settleBusy = (): void => {
    busyOff?.();
    busyOff = live.after(0.1, () => (busy = false));
  };

  /** Stops whatever is moving the camera: an animation to its current value replaces the one in its slot. */
  const halt = (): void => {
    const values = [x, y, zoom, zoom] as const;
    CHANNELS.forEach((key) => live.slot(key).track({ stop() {}, finished: Promise.resolve() }));
  };

  const home = (): void => {
    const v = size();
    const z = minZoom(v, world);
    const t = cameraTarget({ x: world.w / 2, y: world.h / 2 }, z, v, world);
    halt();
    x.set(t.x);
    y.set(t.y);
    zoom.set(z);
  };

  /** After a gesture or a size change: zoom back inside its range and the map back over the view. */
  const settle = (): void => {
    const v = size();
    const z = clampZoom(zoom.get(), v, world);
    const t = clampPan(at(), z, v, world);
    live.slot('cam:z').animate(zoom, z, REST);
    live.slot('cam:x').animate(x, t.x, REST);
    live.slot('cam:y').animate(y, t.y, REST);
  };

  const release = (vx: number, vy: number): void => {
    const v = size();
    const t = clampPan({ x: x.get() + vx * COAST, y: y.get() + vy * COAST }, zoom.get(), v, world);
    // The spring starts with the release velocity, so the throw carries on instead of restarting from rest.
    live.slot('cam:x').animate(x, t.x, { type: 'spring', visualDuration: 0.6, bounce: 0.1, velocity: vx });
    live.slot('cam:y').animate(y, t.y, { type: 'spring', visualDuration: 0.6, bounce: 0.1, velocity: vy });
  };

  return {
    zoom,
    inverse,
    busy: () => busy,
    fit() {
      const v = size();
      if (zoom.get() < minZoom(v, world) - 0.001 || zoom.get() > MAX_ZOOM) settle();
      else {
        const t = clampPan(at(), zoom.get(), v, world);
        x.set(t.x);
        y.set(t.y);
      }
    },
    home,
    flyTo(p, z, inset) {
      const v = size();
      const to = clampZoom(z, v, world);
      const t = cameraTarget(p, to, v, world, inset);
      halt();
      // x and y follow the arc; the scale rides the same spring, so the two land together.
      live.slot('cam:fly').animate(layer, { x: t.x, y: t.y, scale: to }, { ...FLY, path: PATH });
    },
    zoomBy(factor) {
      const v = size();
      const from = zoom.get();
      const to = clampZoom(from * factor, v, world);
      const t = clampPan(zoomAbout(at(), from, to, { x: v.w / 2, y: v.h / 2 }, world), to, v, world);
      halt();
      live.slot('cam:z').animate(zoom, to, REST);
      live.slot('cam:x').animate(x, t.x, REST);
      live.slot('cam:y').animate(y, t.y, REST);
    },
    gestures() {
      scope.run(() => {
        drag(layer, {
          momentum: false,
          onStart: () => {
            busy = true;
            halt();
          },
          // Past the map's edge the layer gives a little; on release it springs back with the throw.
          onMove: () => {
            const b = panBounds(zoom.get(), size(), world);
            x.set(soften(x.get(), b.x[0], b.x[1]));
            y.set(soften(y.get(), b.y[0], b.y[1]));
          },
          onEnd: (_e, info) => {
            release(info.velocity.x, info.velocity.y);
            settleBusy();
          },
        });
        // Fingers, a trackpad and Ctrl + wheel all arrive here.
        pinch(
          layer,
          () => {
            busy = true;
            halt();
            return { onComplete: () => (settle(), settleBusy()) };
          },
          { scale: { min: minZoom(size(), world) * 0.85, max: MAX_ZOOM * 1.15 }, rotate: false, elastic: 0.25 },
        );
      });
    },
  };
}
