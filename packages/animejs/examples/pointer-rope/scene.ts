// Scene: builds the fixed set of DOM and SVG elements, once, and exposes them by name
import { POINTS, SPECIES } from './species.ts';

const NS = 'http://www.w3.org/2000/svg';
export const BEAD_STEP = 3;
export const SNOW = 44;
export const RINGS = 3;

let uid = 0;

function s<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  for (const k in attrs) node.setAttribute(k, String(attrs[k]));
  parent?.append(node);
  return node;
}

export interface Scene {
  stage: HTMLElement;
  svg: SVGSVGElement;
  rays: HTMLElement[];
  snow: SVGCircleElement[];
  rings: SVGCircleElement[];
  halo2: SVGPathElement;
  halo1: SVGPathElement;
  body: SVGPathElement;
  spine: SVGPathElement;
  beads: SVGCircleElement[];
  lure: SVGPathElement;
  bulb: SVGCircleElement;
  headGlow: SVGCircleElement;
  headCore: SVGCircleElement;
  stops: SVGStopElement[];
  grad: SVGLinearGradientElement;
  name?: HTMLElement;
  note?: HTMLElement;
  picks: HTMLButtonElement[];
}

export function buildScene(el: HTMLElement, preview: boolean): Scene {
  const id = `pr${++uid}`;
  const stage = document.createElement('div');
  stage.className = 'stage';
  const rays = [0, 1, 2].map(() => {
    const r = document.createElement('div');
    r.className = 'ray';
    stage.append(r);
    return r;
  });

  const svg = s('svg', { class: 'sea', 'aria-hidden': 'true' });
  stage.append(svg);
  const defs = s('defs', {}, svg);
  const grad = s('linearGradient', { id: `${id}-body`, gradientUnits: 'userSpaceOnUse' }, defs);
  const stops = [0, 0.45, 1].map(o => s('stop', { offset: o }, grad));
  const glowGrad = s('radialGradient', { id: `${id}-glow` }, defs);
  s('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0.9 }, glowGrad);
  s('stop', { offset: 0.35, 'stop-color': 'currentColor', 'stop-opacity': 0.45 }, glowGrad);
  s('stop', { offset: 1, 'stop-color': 'currentColor', 'stop-opacity': 0 }, glowGrad);

  const snowG = s('g', { class: 'snow' }, svg);
  const snow = Array.from({ length: SNOW }, () => s('circle', { r: 1, cx: 0, cy: 0 }, snowG));
  const ringG = s('g', { class: 'rings' }, svg);
  const rings = Array.from({ length: RINGS }, () => s('circle', { class: 'ring', r: 0, opacity: 0 }, ringG));
  const halo2 = s('path', { class: 'halo' }, svg);
  const halo1 = s('path', { class: 'halo' }, svg);
  const body = s('path', { class: 'body', fill: `url(#${id}-body)` }, svg);
  const spine = s('path', { class: 'spine' }, svg);
  const beadG = s('g', { class: 'beads' }, svg);
  const beads = Array.from({ length: Math.floor(POINTS / BEAD_STEP) }, () => s('circle', { r: 1 }, beadG));
  const lure = s('path', { class: 'lure' }, svg);
  const bulb = s('circle', { class: 'bulb', r: 3 }, svg);
  const headGlow = s('circle', { class: 'head-glow', fill: `url(#${id}-glow)` }, svg);
  const headCore = s('circle', { class: 'head-core' }, svg);

  const scene: Scene = { stage, svg, rays, snow, rings, halo2, halo1, body, spine, beads, lure, bulb, headGlow, headCore, stops, grad, picks: [] };

  if (!preview) {
    const hud = document.createElement('div');
    hud.className = 'hud';
    hud.innerHTML = `
      <div class="caption"><b class="name"></b><span class="note"></span></div>
      <p class="hint">Move to lead it. Click or tap to send a pulse. Leave it alone and it wanders.</p>
      <div class="picker" role="group" aria-label="Species"></div>`;
    const picker = hud.querySelector('.picker')!;
    for (const sp of SPECIES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick';
      b.textContent = sp.name;
      picker.append(b);
      scene.picks.push(b);
    }
    scene.name = hud.querySelector<HTMLElement>('.name')!;
    scene.note = hud.querySelector<HTMLElement>('.note')!;
    stage.append(hud);
  }
  el.append(stage);
  return scene;
}
