// The places: pins on the map, the list and chips in the sheet, and the card a selected place shows
import { mapValue, motionValue, stagger, styleEffect, type AnimationOptions } from 'motion';
import type { Live } from '../../shared/live.ts';
import type { Camera } from './camera.ts';
import { CATEGORIES, PLACES, placeById, type Place } from './data.ts';
import type { Detent } from './logic.ts';
import { matches } from './logic.ts';

const SPRING = { type: 'spring', visualDuration: 0.45, bounce: 0.18 } as const;
const BOUNCE: AnimationOptions = { duration: 0.55, ease: ['easeOut', 'easeIn', 'easeOut', 'easeIn'], times: [0, 0.3, 0.55, 0.78, 1] };
const CAT_NAME: Record<string, string> = { food: 'Food', parks: 'Park', culture: 'Culture', shops: 'Shop', transit: 'Transit' };

export interface PlacesDom {
  layer: HTMLElement;
  body: HTMLElement;
  title: HTMLElement;
  close: HTMLElement;
  card: HTMLElement;
  chips: HTMLElement;
  list: HTMLElement;
}
export interface PlacesHooks {
  fly(p: Place): void;
  detent(d: Detent): void;
  /** A drag moved the map or the sheet a moment ago: a click that ends it is not a tap. */
  dragging(): boolean;
}
export interface Places {
  select(id: string | null): void;
  setCat(cat: string): void;
  selected(): string | null;
  /** Click handlers; the full view only. */
  listen(signal: AbortSignal): void;
}

const stars = (r: number): string => `${r.toFixed(1)} ★`;

export function buildPlaces(dom: PlacesDom, cam: Camera, live: Live, hooks: PlacesHooks): Places {
  const { layer, body, card, list } = dom;
  dom.chips.innerHTML = CATEGORIES.map((c) => `<button type="button" class="ms-chip" data-cat="${c.id}" aria-pressed="${c.id === 'all'}">${c.label}</button>`).join('');
  list.innerHTML = PLACES.map(
    (p) => `<li data-layout data-cat="${p.cat}"><button type="button" class="ms-item" data-id="${p.id}"><i class="ms-dot" data-cat="${p.cat}"></i><span class="ms-item-name">${p.name}</span><span class="ms-item-sub">${CAT_NAME[p.cat]} · ${p.walk} walk</span><span class="ms-item-rate">${stars(p.rating)}</span></button></li>`,
  ).join('');
  layer.insertAdjacentHTML(
    'beforeend',
    PLACES.map(
      (p) => `<div class="ms-pin" data-id="${p.id}" data-cat="${p.cat}" style="left:${p.x}px;top:${p.y}px"><div class="ms-pin-in"><button type="button" class="ms-pin-btn" aria-label="${p.name}"></button><span class="ms-label">${p.name}</span></div></div>`,
    ).join(''),
  );
  const pins = Array.from(layer.querySelectorAll<HTMLElement>('.ms-pin'));
  const inner = (id: string): HTMLElement => pins.find((p) => p.dataset.id === id)!.querySelector<HTMLElement>('.ms-pin-in')!;
  const items = Array.from(list.querySelectorAll<HTMLElement>('li'));
  const chips = Array.from(dom.chips.querySelectorAll<HTMLElement>('.ms-chip'));

  // Pins keep their screen size: each cancels the layer's scale. Labels fade in as the map zooms in.
  const labelOpacity = mapValue(cam.zoom, [0.9, 1.5], [0, 1]);
  const radius = motionValue(18);
  live.onDispose(() => [labelOpacity, radius].forEach((v) => v.destroy()));
  for (const pin of pins) {
    live.onDispose(styleEffect(pin, { scale: cam.inverse }));
    live.onDispose(styleEffect(pin.querySelector<HTMLElement>('.ms-label')!, { opacity: labelOpacity }));
  }
  // The card's corners are a value, so a layout animation that resizes it does not squash them.
  live.onDispose(styleEffect(card, { borderRadius: radius }));

  let sel: string | null = null;
  let cat = 'all';

  const bounce = (id: string): void => {
    live.slot(`pin:${id}`).animate(inner(id), { y: [0, -22, 0, -9, 0] }, BOUNCE);
  };

  /** The sheet's body after a selection change: title, card and which blocks show. */
  const showSelection = (): void => {
    const p = sel ? placeById(sel) : null;
    const active = document.activeElement;
    const prevPin = pins.find((pin) => pin.classList.contains('is-sel'));
    dom.title.textContent = p ? p.name : 'Explore Marlow Quay';
    dom.close.hidden = !p;
    card.hidden = !p;
    dom.chips.hidden = !!p;
    list.parentElement!.hidden = !!p;
    for (const pin of pins) pin.classList.toggle('is-sel', pin.dataset.id === sel);
    // Focus on a control this change hid would drop to the body: hand it to the next sensible one.
    const root = layer.closest<HTMLElement>('.ms')!;
    if (!root.hasAttribute('inert') && active instanceof HTMLElement && active !== document.body && active.closest('[hidden]')) {
      const to = p ? dom.close : prevPin && !prevPin.hasAttribute('inert') ? prevPin.querySelector<HTMLElement>('.ms-pin-btn')! : root;
      to.focus({ preventScroll: true });
    }
    if (!p) return;
    card.innerHTML = `<div class="ms-card-in"><p class="ms-meta"><i class="ms-dot" data-cat="${p.cat}"></i>${CAT_NAME[p.cat]} · ${stars(p.rating)} · ${p.walk} walk</p><p class="ms-blurb">${p.blurb}</p><p class="ms-hours">${p.hours}</p></div>`;
    live.slot('card:in').animate(card.firstElementChild!, { opacity: [0, 1], y: [14, 0] }, { duration: 0.4, ease: 'easeOut', delay: 0.1 });
  };

  const select = (id: string | null): void => {
    if (id === sel) return;
    sel = id;
    live.slot('sheet:body').layout(body, showSelection, SPRING);
    if (id) {
      hooks.fly(placeById(id));
      hooks.detent('peek');
      // The pin bounces as the camera arrives.
      live.after(0.95, () => sel === id && bounce(id));
    } else {
      hooks.detent('half');
    }
  };

  const setCat = (next: string): void => {
    if (next === cat) return;
    cat = next;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === cat)));
    live.slot('list:layout').layout(list, () => items.forEach((li) => (li.hidden = !matches(li.dataset.cat!, cat))), SPRING);
    const shown = pins.filter((p) => matches(p.dataset.cat!, cat));
    const hidden = pins.filter((p) => !matches(p.dataset.cat!, cat));
    for (const pin of pins) {
      const off = !matches(pin.dataset.cat!, cat);
      pin.classList.toggle('is-off', off);
      pin.toggleAttribute('inert', off);
    }
    const innerOf = (list: HTMLElement[]): HTMLElement[] => list.map((p) => p.querySelector<HTMLElement>('.ms-pin-in')!);
    // Pins that stay (or return) pop in one after another; the rest shrink away.
    if (shown.length) live.slot('pins:in').animate(innerOf(shown), { opacity: 1, scale: 1 }, { ...SPRING, bounce: 0.35, delay: stagger(0.045) });
    if (hidden.length) live.slot('pins:out').animate(innerOf(hidden), { opacity: 0, scale: 0.3 }, { duration: 0.2, delay: stagger(0.02) });
  };

  return {
    select,
    setCat,
    selected: () => sel,
    listen(signal) {
      const on = (el: Element, fn: (target: HTMLElement) => void, match: string): void =>
        el.addEventListener('click', (e) => {
          const t = (e.target as HTMLElement).closest<HTMLElement>(match);
          if (t && !hooks.dragging()) fn(t);
        }, { signal });
      on(layer, (t) => select(t.closest<HTMLElement>('.ms-pin')!.dataset.id!), '.ms-pin-btn');
      on(list, (t) => select(t.dataset.id!), '.ms-item');
      on(dom.chips, (t) => setCat(t.dataset.cat!), '.ms-chip');
      dom.close.addEventListener('click', () => select(null), { signal });
    },
  };
}
