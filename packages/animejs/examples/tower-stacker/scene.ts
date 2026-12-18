// scene: the isometric CSS 3D stage, pooled boxes and rings, camera and sky
import { utils } from 'animejs';
import { facesAt, HUE0, skyAt } from './palette.ts';

/** Everything is measured in tower units (the base block is 1 wide); `u` converts to pixels. */
export const LEVEL_H = 0.26;
const COS30 = Math.cos(Math.PI / 6);

export interface Box {
  el: HTMLElement;
  x: number; y: number; z: number; // centre
  w: number; h: number; d: number;
  rx: number; rz: number; o: number;
}

export interface Ring {
  el: HTMLElement;
  x: number; y: number; z: number;
  w: number; d: number; s: number; o: number;
}

export interface Camera {
  y: number; // how far the world has moved down, in units
  hue: number;
  sway: number; // degrees of lean
}

const div = (cls: string, parent?: HTMLElement): HTMLElement => {
  const n = document.createElement('div');
  n.className = cls;
  parent?.append(n);
  return n;
};

export function createScene(host: HTMLElement) {
  const sky = div('sky', host);
  const view = div('view', host);
  const world = div('world', view);
  const cam: Camera = { y: 0, hue: HUE0, sway: 0 };
  const used = new Set<Box>();
  const spare: Box[] = [];
  const rings: Ring[] = [];
  let u = 80;
  let width = 560;
  let height = 320;

  const groundY = (): number => height * 0.68;

  function drawBox(b: Box): void {
    b.el.style.transform =
      `translate3d(${b.x * u}px, ${-b.y * u}px, ${b.z * u}px) rotateX(${b.rx}deg) rotateZ(${b.rz}deg) ` +
      `scale3d(${(b.w * u) / 100}, ${(b.h * u) / 100}, ${(b.d * u) / 100})`;
    b.el.style.setProperty('--o', String(b.o));
  }

  function drawRing(r: Ring): void {
    r.el.style.transform =
      `translate3d(${r.x * u}px, ${-r.y * u}px, ${r.z * u}px) rotateX(90deg) scale(${(r.w * r.s * u) / 100}, ${(r.d * r.s * u) / 100})`;
    r.el.style.opacity = String(r.o);
  }

  function drawWorld(): void {
    const dy = groundY() + cam.y * u * COS30;
    world.style.transform =
      `translate(${width / 2}px, ${dy}px) rotateX(-30deg) rotateY(-45deg) rotateZ(${cam.sway}deg)`;
    sky.style.background = skyAt(cam.hue);
  }

  function box(level: number): Box {
    let b = spare.pop();
    if (!b) {
      const el = div('cube', world);
      for (const f of ['top', 'front', 'right']) div(`face ${f}`, el);
      b = { el, x: 0, y: 0, z: 0, w: 1, h: LEVEL_H, d: 1, rx: 0, rz: 0, o: 1 };
    }
    Object.assign(b, { x: 0, y: 0, z: 0, w: 1, h: LEVEL_H, d: 1, rx: 0, rz: 0, o: 1 });
    const c = facesAt(level);
    b.el.style.setProperty('--top', c.top);
    b.el.style.setProperty('--front', c.front);
    b.el.style.setProperty('--right', c.right);
    b.el.style.display = '';
    used.add(b);
    return b;
  }

  function free(b: Box): void {
    if (!used.delete(b)) return;
    b.el.style.display = 'none';
    spare.push(b);
  }

  function ring(): Ring {
    let r = rings.find((q) => q.o <= 0);
    if (!r) {
      if (rings.length >= 4) r = rings[0]!;
      else {
        r = { el: div('ring', world), x: 0, y: 0, z: 0, w: 1, d: 1, s: 1, o: 0 };
        rings.push(r);
      }
    }
    return r;
  }

  /** The camera offset that keeps a tower of this height in the upper half of the stage. */
  const camFor = (top: number): number => Math.max(0, top - (groundY() - height * 0.46) / (u * COS30));

  /** How many levels fit under the top of the tower before they leave the stage. */
  const levelsOnScreen = (): number => Math.ceil((height * 0.6) / (u * COS30 * LEVEL_H)) + 3;

  function layout(): void {
    width = host.clientWidth || 560;
    height = host.clientHeight || 320;
    u = utils.clamp(Math.min(width * 0.26, height * 0.3), 44, 170);
    used.forEach(drawBox);
    rings.forEach(drawRing);
    drawWorld();
  }

  return { cam, box, free, ring, drawBox, drawRing, drawWorld, layout, camFor, levelsOnScreen };
}

export type Scene = ReturnType<typeof createScene>;
