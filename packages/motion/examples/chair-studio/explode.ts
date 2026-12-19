// Explode: a timeline separates parts; DOM callouts track them
import { stagger } from 'motion';
import type { Live } from '../../shared/live.ts';
import { THREE } from '../../shared/three.ts';
import type { Chair } from './chair.ts';
import { PARTS } from './data.ts';
import { placeLabel, projectPoint } from './logic.ts';
import type { Views } from './views.ts';

export interface Explode {
  set(open: boolean): void;
  toggle(): void;
  readonly open: boolean;
  /** Re-reads the label sizes and the canvas size; call on layout changes. */
  measure(): void;
  /** Writes each callout's position from its part's projected anchor. Call every frame, after the camera is aimed. */
  place(camera: THREE.PerspectiveCamera): void;
}

const SPREAD = 1.24;

/** `calls` is the overlay the callouts go into; null in a card, which shows the explode without labels. */
export function createExplode(chair: Chair, calls: HTMLElement | null, views: Views, live: Live, onChange: (open: boolean) => void): Explode {
  let open = false;
  let showing = false;
  const els = calls
    ? PARTS.map((p) => {
        const el = document.createElement('div');
        el.className = 'cs-call';
        el.dataset.flip = 'false';
        el.style.opacity = '0';
        el.innerHTML = `<i></i><b></b><span class="cs-lab"><strong>${p.label}</strong><small>${p.note}</small></span>`;
        calls.append(el);
        return el;
      })
    : [];
  const labs = els.map((el) => el.querySelector<HTMLElement>('.cs-lab')!);
  const sizes = PARTS.map(() => ({ w: 120, h: 40 }));
  let box = { w: 1, h: 1 };
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();

  const run = (next: boolean): void => {
    open = next;
    showing ||= next;
    // One sequence over three kinds of subject: chair parts (Object3D groups), the whole chair, and DOM callouts.
    const seq: unknown[] = [];
    PARTS.forEach((p, i) => {
      const [x, y, z] = next ? p.away : [0, 0, 0];
      if (p.away.every((c) => c === 0)) return;
      const at = next ? i * 0.06 : (PARTS.length - 1 - i) * 0.04;
      seq.push([chair.parts[p.id], { x, y, z }, { type: 'spring', visualDuration: 0.85, bounce: 0.18, at }]);
    });
    seq.push([chair.root, { scale: next ? 0.84 : 1 }, { type: 'spring', visualDuration: 0.9, bounce: 0.05, at: 0 }]);
    if (els.length) seq.push([els, { opacity: next ? 1 : 0 }, { duration: next ? 0.4 : 0.2, delay: next ? stagger(0.08) : 0, at: next ? 0.45 : 0 }]);
    const controls = live.slot('chair:explode').animate(seq as never) as { finished: PromiseLike<unknown> };
    if (!next) controls.finished.then(() => void (showing = open));
    views.spread(next ? SPREAD : 1);
    onChange(next);
  };

  return {
    set: (next) => next !== open && run(next),
    toggle: () => run(!open),
    get open() {
      return open;
    },
    measure() {
      for (const i of els.keys()) {
        sizes[i] = { w: labs[i]!.offsetWidth, h: labs[i]!.offsetHeight };
      }
      const host = calls?.parentElement;
      if (host) box = { w: host.clientWidth, h: host.clientHeight };
    },
    place(camera) {
      if (!showing || !els.length) return;
      m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      PARTS.forEach((p, i) => {
        chair.anchors[p.id].getWorldPosition(v);
        const s = projectPoint(m.elements, [v.x, v.y, v.z], box.w, box.h);
        const el = els[i]!;
        el.style.visibility = s.visible ? 'visible' : 'hidden';
        const { w, h } = sizes[i]!;
        const at = placeLabel(s.x, s.y, box.w, box.h, w, h);
        el.dataset.flip = String(at.flip);
        el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
        labs[i]!.style.transform = `translate(${(at.x - s.x).toFixed(1)}px, ${(at.y - s.y).toFixed(1)}px)`;
      });
    },
  };
}
