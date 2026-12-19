// Deep Sea Descent: builds the scene's DOM once and returns handles the timeline and input use
import { floorArt } from './art-deep.ts';
import { CAST, FLOORS, type Critter } from './cast.ts';
import { ZONES, atm } from './zones.ts';

export interface Creature {
  def: Critter;
  el: HTMLElement;
  bob: HTMLElement;
  glows: Element[];
  pulses: Element[];
}

export interface Scene {
  root: HTMLElement;
  scene: HTMLElement;
  torch: HTMLElement;
  rays: HTMLElement[];
  snow: HTMLElement[];
  heads: { box: HTMLElement; kick: HTMLElement; title: HTMLElement }[];
  notes: HTMLElement[];
  creatures: Creature[];
  floors: { zone: number; el: HTMLElement }[];
  buttons: HTMLButtonElement[];
  dots: HTMLButtonElement[];
  paint(depth: number, temp: number): void;
  setActive(i: number): void;
}

const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: Element, html?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  parent?.append(e);
  return e;
};

const CHEVRON = (up: boolean): string =>
  `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${up ? 'M3 10.5 L8 5.5 L13 10.5' : 'M3 5.5 L8 10.5 L13 5.5'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function buildScene(el: HTMLElement, preview: boolean, snowCount: number): Scene {
  const root = mk('div', 'ds', el);
  if (!preview) root.classList.add('ds-live');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Deep sea descent: scroll, swipe or use the arrow keys to dive through five ocean zones');

  const scene = mk('div', 'ds-scene', root);
  const raysBox = mk('div', 'ds-rays', scene);
  const rays = [0, 1, 2].map(() => mk('i', 'ds-ray', raysBox));
  const snowBox = mk('div', 'ds-snow', scene);
  const snow = Array.from({ length: snowCount }, () => mk('i', 'ds-flake', snowBox));
  const bodies = mk('div', 'ds-bodies', scene);
  const torch = mk('div', 'ds-torch', scene);
  mk('i', 'ds-shade', torch);
  mk('i', 'ds-beam', torch);
  const lights = mk('div', 'ds-lights', scene);

  const floors = FLOORS.map((f) => {
    const wrap = mk('div', 'ds-floor', bodies, floorArt(f.fill, f.rim));
    return { zone: f.zone, el: wrap };
  });

  const creatures: Creature[] = CAST.map((def) => {
    const el = mk('div', 'ds-cr', def.glow ? lights : bodies);
    el.style.left = `${def.x * 100}%`;
    el.style.top = `${def.y * 100}%`;
    el.style.width = `calc(var(--ds-u) * ${def.w}px)`;
    const bob = mk('div', 'ds-bob', el, def.art());
    return { def, el, bob, glows: [...el.querySelectorAll('.gl')], pulses: [...el.querySelectorAll('.jb')] };
  });

  // Top band: zone title, readouts and controls. It stays scrollable by touch (the scene is not).
  const band = mk('div', 'ds-band', root);
  const headBox = mk('div', 'ds-heads', band);
  const heads = ZONES.map((z, i) => {
    const box = mk('div', 'ds-head', headBox);
    const kick = mk('span', 'ds-kick', box, `${i + 1} of ${ZONES.length} &middot; ${z.range}`);
    const title = mk('h2', 'ds-h2', box, z.name);
    return { box, kick, title };
  });

  const read = mk('div', 'ds-read', band);
  const depthEl = mk('div', 'ds-depth', read);
  const sub = mk('div', 'ds-sub', read);
  const atmEl = mk('span', 'ds-atm', sub);
  const tempEl = mk('span', 'ds-temp', sub);

  const buttons: HTMLButtonElement[] = [];
  const dots: HTMLButtonElement[] = [];
  if (!preview) {
    const ctl = mk('div', 'ds-ctl', read);
    for (const dir of [-1, 1]) {
      const b = mk('button', 'ds-btn', ctl, CHEVRON(dir < 0));
      b.type = 'button';
      b.dataset.dir = String(dir);
      b.setAttribute('aria-label', dir < 0 ? 'Up one zone' : 'Down one zone');
      buttons.push(b);
    }
    const dotBox = mk('div', 'ds-dots', ctl);
    ZONES.forEach((z, i) => {
      const d = mk('button', 'ds-dot', dotBox);
      d.type = 'button';
      d.dataset.zone = String(i);
      d.setAttribute('aria-label', `${z.name}, ${z.range}`);
      dots.push(d);
    });
  }

  const notesBox = mk('div', 'ds-notes', root);
  const notes = ZONES.map((z) => mk('p', 'ds-note', notesBox, z.copy));

  return {
    root,
    scene,
    torch,
    rays,
    snow,
    heads,
    notes,
    creatures,
    floors,
    buttons,
    dots,
    paint(depth, temp) {
      depthEl.innerHTML = `${Math.round(depth).toLocaleString('en-US')}<small>m</small>`;
      atmEl.textContent = `${atm(depth).toLocaleString('en-US')} atm`;
      tempEl.textContent = `${temp.toFixed(1)} \u00b0C`;
    },
    setActive(i) {
      root.dataset.zone = String(i);
      dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
      if (buttons[0]) buttons[0].disabled = i <= 0;
      if (buttons[1]) buttons[1].disabled = i >= ZONES.length - 1;
    },
  };
}
