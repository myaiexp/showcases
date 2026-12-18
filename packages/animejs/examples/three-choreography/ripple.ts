// Ripple: find the instances nearest the pointer on screen and shear them on a channel formations never write
import { animate } from 'animejs';
import * as THREE from 'three';
import type { Instance } from './scene.ts';

type Anim = ReturnType<typeof animate>;

export interface RippleOptions {
  surface: HTMLElement;
  camera: THREE.Camera;
  mesh: THREE.Object3D;
  instances: Instance[];
}

/** One rise-and-fall: zero at both ends, so a tile always returns to rest. */
const bump = (t: number): number => Math.sin(Math.PI * t) ** 1.4;

export function createRipples(opts: RippleOptions) {
  const live: Anim[] = [];
  const v = new THREE.Vector3();
  const near: { i: number; d: number }[] = [];

  /** `px`, `py` are client coordinates of the pointer. */
  function at(px: number, py: number): void {
    const rect = opts.surface.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const mx = px - rect.left;
    const my = py - rect.top;
    const radius = Math.min(130, Math.max(48, Math.min(w, h) * 0.17));
    near.length = 0;
    opts.mesh.updateMatrixWorld();
    opts.instances.forEach((inst, i) => {
      v.set(inst.x, inst.y, inst.z).applyMatrix4(opts.mesh.matrixWorld).project(opts.camera);
      if (v.z > 1) return;
      const d = Math.hypot((v.x * 0.5 + 0.5) * w - mx, (-v.y * 0.5 + 0.5) * h - my);
      if (d < radius) near.push({ i, d });
    });
    if (!near.length) return;
    near.sort((a, b) => a.d - b.d);
    const picked = near.slice(0, 40);
    // skewX/skewZ are never written by a formation, so a plain tween on them can't fight the moves. Each
    // runs from an explicit 0 and its ease ends at 0, so a ripple that overrides another still rests flat.
    const a = animate(
      picked.map((n) => opts.instances[n.i]!),
      {
        skewX: [0, 38],
        skewZ: [0, -38],
        delay: (_?: unknown, k = 0) => (picked[k]!.d / radius) * 300,
        duration: 900,
        ease: bump,
      },
    );
    // An overridden or finished animation is gone: drop it, or this list would grow for ever.
    for (let k = live.length - 1; k >= 0; k--) if (live[k]!.completed || live[k]!.cancelled) live.splice(k, 1);
    live.push(a);
  }

  return {
    at,
    destroy: () => {
      live.forEach((a) => a.cancel());
      live.length = 0;
    },
  };
}
