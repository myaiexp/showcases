// Text labels pinned to 3D points: DOM tags over the canvas, moved every frame
import * as THREE from 'three';
import type { Vec3 } from 'mathcat';

export interface Label {
  el: HTMLDivElement;
  /** Changes the text. */
  set(text: string): void;
}

export interface Labels {
  add(text: string, at: () => Vec3 | null | undefined): Label;
  update(width: number, height: number): void;
}

/** Labels live in `frame` (the canvas' positioned parent) and follow `camera`. */
export function createLabels(frame: HTMLElement, camera: THREE.Camera, small: boolean): Labels {
  const items: { el: HTMLDivElement; at: () => Vec3 | null | undefined }[] = [];
  const v = new THREE.Vector3();
  return {
    add(text, at) {
      const el = document.createElement('div');
      el.style.cssText = `position:absolute;left:0;top:0;pointer-events:none;white-space:nowrap;
        font:${small ? 10 : 12}px/1.2 ui-monospace,monospace;color:#f4f1ea;padding:1px 5px;border-radius:4px;
        background:rgba(20,24,33,.72);transform:translate(-50%,-100%)`;
      el.textContent = text;
      frame.append(el);
      items.push({ el, at });
      return { el, set: (t) => (el.textContent = t) };
    },
    update(width, height) {
      for (const { el, at } of items) {
        const p = at();
        if (!p) {
          el.style.display = 'none';
          continue;
        }
        v.set(p[0], p[1], p[2]).project(camera);
        const behind = v.z > 1;
        el.style.display = behind ? 'none' : '';
        el.style.left = `${((v.x + 1) / 2) * width}px`;
        el.style.top = `${((1 - v.y) / 2) * height}px`;
      }
    },
  };
}
