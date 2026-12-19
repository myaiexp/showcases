// The filmstrip: drag a grip to reorder, add slides, delete, pick a transition
import { drag, motionValue, styleEffect, transformValue, type scopeMotion } from 'motion';
import { LIFTED, type Live } from '../../shared/live.ts';
import { MAX_SLIDES, MIN_SLIDES, slotFromDrag, TRANSITIONS } from './logic.ts';
import { KINDS, KIND_NAMES, renderSlide, slideName, type Slide } from './slides.ts';
import type { Story } from './story.ts';

const SHIFT = { type: 'spring', visualDuration: 0.34, bounce: 0.1 } as const;
const SETTLE = { type: 'spring', visualDuration: 0.35, bounce: 0.25 } as const;
const LIFT = { type: 'spring', visualDuration: 0.2, bounce: 0.3 } as const;
const GRIP = '<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="4" cy="3" r="1"/><circle cx="8" cy="3" r="1"/><circle cx="4" cy="6" r="1"/><circle cx="8" cy="6" r="1"/><circle cx="4" cy="9" r="1"/><circle cx="8" cy="9" r="1"/></svg>';
const cap = (s: string): string => s[0]!.toUpperCase() + s.slice(1);

export interface Strip {
  /** Brings the thumbnails in line with the story. */
  render(): void;
  setNow(id: string): void;
  /** Whether the strip lies along the stage's bottom (compact) rather than beside it. */
  setHorizontal(on: boolean): void;
  selected(): string | undefined;
  select(id: string | undefined): void;
  destroy(): void;
}

interface Deps {
  parent: HTMLElement;
  story: Story;
  live: Live;
  scope: ReturnType<typeof scopeMotion>;
  signal: AbortSignal;
  preview: boolean;
}

interface Thumb {
  el: HTMLElement;
  card: HTMLElement;
  art: HTMLElement;
  num: HTMLElement;
  badge: HTMLElement;
  slide?: Slide;
}

export function createStrip({ parent, story, live, scope, signal, preview }: Deps): Strip {
  const el = document.createElement('aside');
  el.className = 'se-strip';
  el.setAttribute('aria-label', 'Slides');
  el.innerHTML = `<ol class="se-list"></ol>${
    preview
      ? ''
      : `<div class="se-tools">
      <div class="se-add"><button class="se-addbtn" type="button" aria-expanded="false">+ Add slide</button>
        <div class="se-menu" role="menu" hidden>${KINDS.map((k) => `<button type="button" role="menuitem" data-kind="${k}">${KIND_NAMES[k]}</button>`).join('')}</div></div>
      <div class="se-trs" role="radiogroup" aria-label="Transition">${TRANSITIONS.map((t) => `<button type="button" role="radio" data-tr="${t}" aria-checked="false">${cap(t)}</button>`).join('')}</div>
      <button class="se-del" type="button" aria-label="Delete the selected slide">Delete</button></div>`
  }`;
  parent.append(el);
  const list = el.querySelector<HTMLElement>('.se-list')!;
  const addBtn = el.querySelector<HTMLButtonElement>('.se-addbtn');
  const menu = el.querySelector<HTMLElement>('.se-menu');
  const delBtn = el.querySelector<HTMLButtonElement>('.se-del');
  const radios = [...el.querySelectorAll<HTMLElement>('[data-tr]')];

  let horizontal = false;
  let selectedId: string | undefined = story.slides()[0]?.id;
  let nowId: string | undefined;
  const radius = motionValue(9);
  const stops: VoidFunction[] = [];
  live.onDispose(() => radius.destroy());

  // The thumbnail row of a pool id is made the first time the id is used and kept: at most MAX_SLIDES exist.
  const thumbs = new Map<string, Thumb>();
  const move = (li: HTMLElement, to: number): void => {
    const from = [...list.children].indexOf(li);
    if (from < 0 || from === to) return;
    // What the dragged thumbnail passes makes room with a layout animation; it follows the pointer outside it.
    live.slot('strip:flow').layout(list, () => list.insertBefore(li, list.children[to + (to > from ? 1 : 0)] ?? null), SHIFT);
  };
  const pitch = (): number => {
    const [a, b] = [list.children[0] as HTMLElement | undefined, list.children[1] as HTMLElement | undefined];
    if (!a || !b) return 1;
    return horizontal ? b.offsetLeft - a.offsetLeft : b.offsetTop - a.offsetTop;
  };

  /** A grip drag: dx/dy follow the pointer, `base` makes up for the thumbnails the dragged one has passed. */
  const armDrag = (id: string, t: Thumb, grip: HTMLElement): void => {
    const [dx, dy, base, lift] = [motionValue(0), motionValue(0), motionValue(0), motionValue(1)];
    // Both axes are read so the value tracks all three; only the strip's own axis moves the card.
    const tx = transformValue(() => {
      const [a, , c] = [dx.get(), dy.get(), base.get()];
      return horizontal ? a + c : 0;
    });
    const ty = transformValue(() => {
      const [, b, c] = [dx.get(), dy.get(), base.get()];
      return horizontal ? 0 : b + c;
    });
    const fx = styleEffect(t.card, { x: tx, y: ty, scale: lift });
    live.onDispose(() => {
      fx();
      [dx, dy, base, lift, tx, ty].forEach((v) => v.destroy());
    });
    let [start, index, origin, step] = [0, 0, 0, 1];
    const along = (): typeof dx => (horizontal ? dx : dy);
    grip.addEventListener('pointerdown', (e) => e.stopPropagation());
    stops.push(
      ...scope.run(() => [
        drag(grip, {
          x: dx,
          y: dy,
          momentum: false,
          onStart: () => {
            [dx, dy, base].forEach((v) => v.stop());
            step = pitch();
            start = index = [...list.children].indexOf(t.el);
            origin = along().get() + base.get();
            // The dragged thumbnail leaves layout animations while it is held.
            t.el.removeAttribute('data-layout');
            t.el.setAttribute(LIFTED, '');
            t.el.dataset.drag = '';
            live.slot(`thumb-${id}:lift`).animate(lift, 1.07, LIFT);
          },
          onMove: (_e, info) => {
            const to = slotFromDrag(start, (horizontal ? info.offset.x : info.offset.y) + origin, step, list.children.length);
            if (to === index) return;
            base.set(base.get() - (to - index) * step);
            index = to;
            move(t.el, to);
          },
          onEnd: () => {
            t.el.setAttribute('data-layout', '');
            t.el.removeAttribute(LIFTED);
            delete t.el.dataset.drag;
            live.slot(`thumb-${id}:dx`).animate(dx, 0, SETTLE);
            live.slot(`thumb-${id}:dy`).animate(dy, 0, SETTLE);
            live.slot(`thumb-${id}:base`).animate(base, 0, SETTLE);
            live.slot(`thumb-${id}:lift`).animate(lift, 1, SETTLE);
            if (index !== start) story.move(start, index);
          },
        }),
      ]),
    );
    // The same move from the keyboard, for a grip that has focus.
    grip.addEventListener(
      'keydown',
      (e) => {
        const by = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : 0;
        if (!by) return;
        e.preventDefault();
        e.stopPropagation();
        const from = story.slides().findIndex((s) => s.id === id);
        if (from >= 0 && from + by >= 0 && from + by < story.slides().length) story.move(from, from + by);
        queueMicrotask(() => grip.focus({ preventScroll: true }));
      },
      { signal },
    );
  };

  const thumbFor = (id: string): Thumb => {
    let t = thumbs.get(id);
    if (t) return t;
    const li = document.createElement('li');
    li.className = 'se-thumb';
    li.dataset.id = id;
    li.setAttribute('data-layout', '');
    li.innerHTML = `<div class="se-card"><${preview ? 'div' : 'button type="button"'} class="se-pick"><span class="se-mini"></span></${preview ? 'div' : 'button'}>
      <b class="se-num"></b><i class="se-badge"></i>${preview ? '' : `<span class="se-grip" tabindex="0" role="button">${GRIP}</span>`}</div>`;
    const q = (s: string): HTMLElement => li.querySelector<HTMLElement>(s)!;
    t = { el: li, card: q('.se-card'), art: q('.se-mini'), num: q('.se-num'), badge: q('.se-badge') };
    thumbs.set(id, t);
    // Corners are a motion value, so the layout animation's scale does not squash them.
    live.onDispose(styleEffect(li, { borderRadius: radius }));
    if (!preview) {
      q('.se-pick').addEventListener('click', () => select(id), { signal });
      armDrag(id, t, q('.se-grip'));
    }
    return t;
  };

  const sync = (): HTMLElement[] => {
    const slides = story.slides();
    const keep = new Set(slides.map((s) => s.id));
    const fresh: HTMLElement[] = [];
    for (const [id, t] of thumbs) if (!keep.has(id) && t.el.parentNode) t.el.remove();
    slides.forEach((s, i) => {
      const t = thumbFor(s.id);
      if (!t.el.parentNode) fresh.push(t.card);
      if (t.slide !== s) {
        t.slide = s;
        t.art.replaceChildren(renderSlide(s));
      }
      t.num.textContent = String(i + 1);
      t.badge.textContent = cap(s.transition);
      t.card.querySelector('.se-pick')!.setAttribute('aria-label', `Slide ${i + 1}: ${slideName(s)}, ${s.transition} transition`);
      t.card.querySelector('.se-grip')?.setAttribute('aria-label', `Move slide ${i + 1}: drag, or arrow keys`);
      if (list.children[i] !== t.el) list.insertBefore(t.el, list.children[i] ?? null);
    });
    flag(selectedId, 'selected');
    flag(nowId, 'now');
    return fresh;
  };

  const flag = (id: string | undefined, name: 'selected' | 'now'): void => {
    for (const [tid, t] of thumbs) {
      if (tid === id) t.el.dataset[name] = '';
      else delete t.el.dataset[name];
    }
  };
  /** Keeps the slide in view along the strip's own axis. */
  const reveal = (id: string | undefined): void => {
    const t = id ? thumbs.get(id) : undefined;
    if (!t?.el.parentNode) return;
    const [pos, size, view, at] = horizontal
      ? [t.el.offsetLeft, t.el.offsetWidth, list.clientWidth, list.scrollLeft]
      : [t.el.offsetTop, t.el.offsetHeight, list.clientHeight, list.scrollTop];
    const to = Math.max(0, Math.min(pos - 8, pos + size + 8 - view));
    if (pos - 8 >= at && pos + size + 8 <= at + view) return;
    live.slot('strip:scroll').animate(at, to, {
      duration: 0.4,
      ease: 'easeOut',
      onUpdate: (v: number) => {
        if (horizontal) list.scrollLeft = v;
        else list.scrollTop = v;
      },
    });
  };

  const tools = (): void => {
    if (!addBtn) return;
    const n = story.slides().length;
    addBtn.disabled = n >= MAX_SLIDES;
    delBtn!.disabled = n <= MIN_SLIDES;
    const tr = story.slides().find((s) => s.id === selectedId)?.transition;
    for (const r of radios) r.setAttribute('aria-checked', String(r.dataset.tr === tr));
    if (n >= MAX_SLIDES) setMenu(false);
  };
  function setMenu(open: boolean): void {
    if (!menu || menu.hidden === !open) return;
    menu.hidden = !open;
    addBtn!.setAttribute('aria-expanded', String(open));
  }
  function select(id: string | undefined): void {
    selectedId = id;
    flag(id, 'selected');
    tools();
  }

  if (!preview && addBtn) {
    addBtn.addEventListener('click', () => setMenu(menu!.hasAttribute('hidden')), { signal });
    menu!.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-kind]');
      if (!b) return;
      setMenu(false);
      addBtn!.focus({ preventScroll: true });
      const made = story.add(b.dataset.kind as (typeof KINDS)[number], selectedId);
      if (made) select(made.id);
    }, { signal });
    el.querySelector('.se-trs')!.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-tr]');
      if (b && selectedId) story.setTransition(selectedId, b.dataset.tr as (typeof TRANSITIONS)[number]);
    }, { signal });
    delBtn!.addEventListener('click', () => {
      const slides = story.slides();
      const at = slides.findIndex((s) => s.id === selectedId);
      if (at < 0 || !story.remove(selectedId!)) return;
      select(story.slides()[Math.min(at, story.slides().length - 1)]?.id);
      // At the minimum the button disables itself, which would drop focus to the page.
      if (delBtn!.disabled) list.querySelector<HTMLElement>(`[data-id="${selectedId}"] .se-pick`)?.focus({ preventScroll: true });
    }, { signal });
  }

  sync();
  select(selectedId);

  return {
    render() {
      let fresh: HTMLElement[] = [];
      live
        .slot('strip:flow')
        .layout(list, () => void (fresh = sync()), SHIFT)
        .then(
          () => fresh.forEach((c, i) => live.slot(`thumb-new-${i}:in`).animate(c, { opacity: [0, 1] }, { duration: 0.3 })),
          () => undefined,
        );
      tools();
    },
    setNow(id) {
      if (id === nowId) return;
      nowId = id;
      flag(id, 'now');
      reveal(id);
    },
    setHorizontal(on) {
      horizontal = on;
    },
    selected: () => selectedId,
    select,
    destroy() {
      stops.forEach((s) => s());
    },
  };
}
