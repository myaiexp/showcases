// The calendar: views, drops, resizes, creation and removal
import type { Chrome } from './chrome.ts';
import { FLIGHT, LAYOUT, SETTLE, SPRING, type Cal, type Ctx, type View } from './ctx.ts';
import type { Ev } from './data.ts';
import { createEventEl, type EvEl, type EvHost, type Mode } from './events.ts';
import type { Grid } from './grid.ts';
import { LONG_DAYS, clamp, clampDur, clampStart, dateOf, dropSlot, freeStart, groupByDay, layoutLanes, yOf } from './logic.ts';
import type { Model } from './model.ts';

export interface Calendar extends Cal {
  /** Re-arms the events for a changed layout (phone or not) by rebuilding them. */
  rearm(): void;
}

interface Opts {
  ctx: Ctx;
  grid: Grid;
  model: Model;
  chrome: Chrome;
  ppm: number;
  view: View;
  day: number;
}

export function createCalendar({ ctx, grid, model, chrome, ppm, view, day }: Opts): Calendar {
  const { live, root } = ctx;
  const els = new Map<number, EvEl>();
  let selected: number | undefined;
  let shown: View | undefined;
  let gridScroll = Math.max(0, yOf(8 * 60, ppm) - 6);

  const host: EvHost = {
    ppm,
    scroller: grid.scroller,
    selected: () => selected,
    toggle(id) {
      selected = selected === id ? undefined : id;
      els.forEach((r, k) => r.el.toggleAttribute('data-sel', k === selected));
    },
    remove: (id) => api.remove(id),
    nudge(id, dDay, dMin, resize) {
      const ev = model.events.get(id);
      if (!ev) return;
      if (resize) api.resizeTo(id, ev.dur + dMin);
      else api.move(id, view === 'day' ? ev.day : clamp(ev.day + dDay, 0, 6), ev.start + dMin);
    },
    compact: () => root.dataset.size === 'compact',
    resized: (rec, dur) => commitResize(rec, dur),
    dropped: (rec, rect) => commitDrop(rec, rect),
  };

  const build = (ev: Ev, mode: Mode): EvEl => {
    const rec = createEventEl(ev, mode, ctx, host, model.key(ev.id));
    els.set(ev.id, rec);
    return rec;
  };

  // Removing the focused event would drop focus to the body: hand it to a neighbour, or to the calendar.
  const keepFocus = (el: HTMLElement): void => {
    const at = document.activeElement;
    if (!at || !el.contains(at)) return;
    const all = [...root.querySelectorAll<HTMLElement>('.cw-ev')];
    const i = all.indexOf(el);
    (all[i + 1] ?? all[i - 1] ?? root).focus({ preventScroll: true });
  };
  // Elements that went through a layout update leave only inside one, with their gestures stopped first.
  const drop = (rec: EvEl): void => {
    rec.destroy();
    keepFocus(rec.el);
    rec.el.remove();
    els.delete(rec.ev.id);
  };

  /** Side-by-side lanes for one day's events, as inline position: layout animations carry the others to them. */
  const placeDay = (d: number): void => {
    const mine = [...els.values()].filter((r) => r.ev.day === d && r.el.dataset.mode === 'grid');
    const lanes = layoutLanes(mine.map((r) => ({ id: r.ev.id, start: r.ev.start, dur: r.ev.dur })));
    for (const r of mine) {
      const l = lanes.get(r.ev.id) ?? { lane: 0, lanes: 1 };
      const s = r.el.style;
      s.top = `${yOf(r.ev.start, ppm)}px`;
      s.left = `${(l.lane / l.lanes) * 100}%`;
      s.width = `${100 / l.lanes}%`;
      s.zIndex = String(1 + l.lane);
    }
  };

  // Every view change rebuilds the visible events: the same ids again, so each flies to its place in the next view.
  const fill = (): void => {
    const was = new Set(els.keys());
    const at = document.activeElement as HTMLElement | null;
    const focusId = at?.closest<HTMLElement>('.cw-ev') && root.contains(at) ? Number(at.closest<HTMLElement>('.cw-ev')!.dataset.id) : undefined;
    if (shown && shown !== 'agenda') gridScroll = grid.scroller.scrollTop;
    for (const r of els.values()) {
      r.destroy();
      r.el.remove();
    }
    els.clear();
    grid.agenda.replaceChildren();
    root.dataset.view = view;
    root.dataset.day = String(day);
    chrome.sync(view, day);
    grid.cols.forEach((c, i) => c.toggleAttribute('data-on', i === day));
    if (view === 'agenda') {
      for (const g of groupByDay(model.events.values())) {
        const head = document.createElement('div');
        head.className = 'cw-agday';
        head.dataset.agday = String(g.day);
        head.setAttribute('data-layout', '');
        head.innerHTML = `<b>${LONG_DAYS[g.day]}</b><span>${dateOf(g.day)} December</span>`;
        grid.agenda.append(head);
        for (const ev of g.items) grid.agenda.append(build(ev, 'agenda').el);
      }
    } else {
      const list = view === 'day' ? model.onDay(day) : [...model.events.values()];
      for (const ev of list) grid.cols[ev.day]!.append(build(ev, 'grid').el);
      for (let d = 0; d < 7; d++) placeDay(d);
    }
    // Events that were not in the last view have nothing to fly from: they fade in one after another.
    const added = [...els].filter(([id]) => !was.has(id)).map(([, r]) => r);
    added.forEach((r, i) => r.fadeIn(i, added.length));
    grid.scroller.scrollTop = view === 'agenda' ? 0 : gridScroll;
    shown = view;
    if (focusId !== undefined) (els.get(focusId)?.el ?? root).focus({ preventScroll: true });
  };

  const update = (fn: () => void): void => {
    live.slot(LAYOUT).layout(root, fn, SPRING);
  };
  const render = (): void => {
    const b = live.slot(LAYOUT).layout(root, fill, SPRING);
    for (const id of model.events.keys()) b.shared(`ev-${id}`, FLIGHT);
  };

  // Appending a node blurs it when it has focus: hand focus back, so arrow-key nudging goes on.
  const place = (rec: EvEl, col: HTMLElement): void => {
    const had = document.activeElement === rec.el;
    col.append(rec.el);
    if (had) rec.el.focus({ preventScroll: true });
  };

  // A dropped card keeps its place under the pointer: its wrapper jumps to the new slot and the card glides across.
  function commitDrop(rec: EvEl, rect: DOMRect): void {
    const ev = rec.ev;
    const old = ev.day;
    const cols = view === 'day' ? [grid.cols[day]!] : grid.cols;
    const { column, start } = dropSlot({
      top: rect.top,
      centerX: rect.left + rect.width / 2,
      gridTop: cols[0]!.getBoundingClientRect().top,
      spans: cols.map((c) => c.getBoundingClientRect()),
      pxPerMin: ppm,
      dur: ev.dur,
    });
    ev.day = view === 'day' ? day : column;
    ev.start = start;
    update(() => {
      place(rec, grid.cols[ev.day]!);
      rec.restore();
      placeDay(old);
      if (ev.day !== old) placeDay(ev.day);
      rec.paint();
      rec.settle(rect, rec.el.getBoundingClientRect());
    });
  }

  function commitResize(rec: EvEl, dur: number): void {
    rec.ev.dur = dur;
    if (rec.h) live.slot(`${rec.key}:h`).animate(rec.h, dur * ppm, SETTLE);
    update(() => {
      placeDay(rec.ev.day);
      rec.paint();
    });
  }

  const api: Calendar = {
    get view() {
      return view;
    },
    get day() {
      return day;
    },
    setView(v, d) {
      const next = d ?? day;
      if (v === view && next === day) return;
      view = v;
      day = next;
      render();
    },
    setDay(d) {
      if (view === 'week') return api.setView('day', d);
      if (d === day) return;
      day = d;
      if (view === 'day') return render();
      update(() => {
        chrome.sync(view, day);
        grid.cols.forEach((c, i) => c.toggleAttribute('data-on', i === day));
        const head = grid.agenda.querySelector<HTMLElement>(`[data-agday="${d}"]`);
        if (head) grid.scroller.scrollTo({ top: head.offsetTop - 4, behavior: 'smooth' });
      });
    },
    move(id, d, start) {
      const ev = model.events.get(id);
      if (!ev) return;
      const old = ev.day;
      ev.day = d;
      ev.start = clampStart(start, ev.dur);
      const rec = els.get(id);
      if (!rec || view === 'agenda' || (view === 'day' && d !== day)) return render();
      update(() => {
        place(rec, grid.cols[d]!);
        placeDay(old);
        placeDay(d);
        rec.paint();
      });
    },
    resizeTo(id, dur) {
      const ev = model.events.get(id);
      const rec = els.get(id);
      if (!ev) return;
      const next = clampDur(ev.start, Math.round(dur / 15) * 15);
      if (rec) return commitResize(rec, next);
      ev.dur = next;
    },
    make(d, start) {
      if (view === 'agenda') return undefined;
      const { ev, evicted } = model.add(d, start);
      update(() => {
        const old = evicted && els.get(evicted.id);
        if (old) drop(old);
        if (view === 'week' || ev.day === day) {
          const rec = build(ev, 'grid');
          grid.cols[ev.day]!.append(rec.el);
          rec.pop();
        }
        placeDay(ev.day);
        if (evicted) placeDay(evicted.day);
      });
      chrome.legend();
      return ev.id;
    },
    remove(id) {
      const ev = model.remove(id);
      if (!ev) return;
      if (selected === id) selected = undefined;
      update(() => {
        const rec = els.get(id);
        if (rec) drop(rec);
        if (view === 'agenda') {
          const head = grid.agenda.querySelector(`[data-agday="${ev.day}"]`);
          if (head && !grid.agenda.querySelector(`.cw-ev[data-day="${ev.day}"]`)) head.remove();
        } else placeDay(ev.day);
      });
      chrome.legend();
    },
    freeStart: () => freeStart(day, model.events.values()),
    find: (title, d) => [...model.events.values()].find((e) => e.title === title && (d === undefined || e.day === d)),
    rearm() {
      if (view !== 'agenda') render();
    },
  };

  live.onDispose(() => {
    els.forEach((r) => r.destroy());
    els.clear();
  });
  fill();
  chrome.legend();
  return api;
}
