// The queue: a bottom sheet (a column when wide) whose rows reorder by handle and leave by swipe
import { drag, motionValue, stagger, styleEffect, transformValue, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import { ICONS } from './icons.ts';
import { clamp, collapseFromRelease, moveTo, removeAt, shuffled, type Session } from './logic.ts';
import { trackById } from './data.ts';
import { createRow, type Row, type RowHost } from './queue-row.ts';
import { tap } from './tap.ts';

const SHEET = { type: 'spring', visualDuration: 0.45, bounce: 0.12 } as const;
/** How the rows a dragged row passes make room. */
const SHIFT = { type: 'spring', visualDuration: 0.32, bounce: 0.1 } as const;

export interface Queue {
  /** Brings the rows in line with the session: leavers go, newcomers appear, the rest glide. */
  render(): void;
  openSheet(): void;
  closeSheet(): void;
  isSheetOpen(): boolean;
  setWide(wide: boolean): void;
  measure(): void;
  destroy(): void;
}

interface Deps {
  parent: HTMLElement;
  live: Live;
  scope: ReturnType<typeof scopeMotion>;
  signal: AbortSignal;
  preview: boolean;
  get(): Session;
  /** Applies a change to the session; `silent` when the rows already show it. */
  edit(fn: (s: Session) => Session, silent: boolean): void;
}

export function createQueue(d: Deps): Queue {
  const { live, scope, preview } = d;
  const scrim = document.createElement('div');
  scrim.className = 'mp-scrim';
  const sheet = document.createElement('aside');
  sheet.className = 'mp-q';
  sheet.setAttribute('aria-label', 'Up next');
  sheet.innerHTML = `<div class="mp-q-grab"><i></i></div>
    <header class="mp-q-h"><h2>Up next</h2><span class="mp-q-n"></span><span class="mp-q-gap"></span></header>
    <ol class="mp-q-list"></ol>`;
  d.parent.append(scrim, sheet);
  const list = sheet.querySelector<HTMLElement>('.mp-q-list')!;
  const grab = sheet.querySelector<HTMLElement>('.mp-q-grab')!;
  const count = sheet.querySelector<HTMLElement>('.mp-q-n')!;
  const head = sheet.querySelector<HTMLElement>('.mp-q-h')!;
  const mk = (label: string, svg: string): HTMLElement => {
    const b = document.createElement(preview ? 'span' : 'button');
    if (!preview) (b as HTMLButtonElement).type = 'button';
    b.className = 'mp-ico';
    b.setAttribute('aria-label', label);
    b.innerHTML = svg;
    return b;
  };
  const shuffleBtn = mk('Shuffle the queue', ICONS.shuffle);
  const closeBtn = mk('Close the queue', ICONS.down);
  closeBtn.classList.add('mp-q-close');
  head.append(shuffleBtn, closeBtn);

  // qy is the sheet's offset from fully open; the scrim fades with it.
  let sheetH = 400;
  let open = false;
  let wide = false;
  const qy = motionValue(0);
  const veil = transformValue(() => clamp(1 - qy.get() / sheetH, 0, 1));
  const fx = [styleEffect(sheet, { y: qy }), styleEffect(scrim, { opacity: veil })];
  live.onDispose(() => {
    fx.forEach((f) => f());
    qy.destroy();
    veil.destroy();
  });

  const host: RowHost = {
    count: () => list.children.length,
    indexOf: (el) => [...list.children].indexOf(el),
    pitch: () => {
      const [a, b] = [list.children[0] as HTMLElement | undefined, list.children[1] as HTMLElement | undefined];
      return a && b ? b.offsetTop - a.offsetTop : (a?.offsetHeight ?? 56);
    },
    move(el, to) {
      const from = host.indexOf(el);
      if (from < 0 || from === to) return;
      // Whatever the dragged row passes makes room with a layout animation; the row itself is
      // outside it (see queue-row.ts) and keeps following the pointer.
      live.slot('q:flow').layout(list, () => list.insertBefore(el, list.children[to + (to > from ? 1 : 0)] ?? null), SHIFT);
      d.edit((s) => moveTo(s, from, to), true);
    },
    remove: (id) => d.edit((s) => removeAt(s, s.queue.indexOf(id)), false),
  };

  // One row per track, made when it is first queued: at most one per track in the library.
  const rows = new Map<string, Row>();
  const rowFor = (id: string): Row => {
    let r = rows.get(id);
    if (!r) {
      r = createRow({ track: trackById(id), live, scope, preview, host });
      rows.set(id, r);
    }
    return r;
  };
  live.onDispose(() => rows.forEach((r) => r.destroy()));

  const sync = (): Row[] => {
    const want = d.get().queue;
    const keep = new Set(want);
    const fresh: Row[] = [];
    for (const [id, r] of rows) {
      if (r.el.parentNode && !keep.has(id)) {
        r.el.remove();
        r.reset();
      }
    }
    want.forEach((id, i) => {
      const r = rowFor(id);
      if (!r.el.parentNode) fresh.push(r);
      if (list.children[i] !== r.el) list.insertBefore(r.el, list.children[i] ?? null);
    });
    count.textContent = `${want.length} tracks`;
    return fresh;
  };

  const stagger_in = (items: Row[]): void => {
    if (!items.length) return;
    live.slot('q:in').animate(items.flatMap((r) => r.parts), { opacity: [0, 1], x: [18, 0] }, { duration: 0.4, delay: stagger(0.035) });
  };

  const home = (): number => (wide || open ? 0 : sheetH + 24);

  const setOpen = (on: boolean): void => {
    if (wide || open === on) return;
    open = on;
    size();
    if (on) {
      sheet.dataset.open = '';
      scrim.dataset.open = '';
      live.slot('q:y').animate(qy, 0, SHEET);
      stagger_in([...rows.values()].filter((r) => r.el.parentNode));
    } else {
      // The sheet is about to be hidden: a focused control in it would drop focus to body.
      if (sheet.contains(document.activeElement)) d.parent.focus({ preventScroll: true });
      live.slot('q:y').animate(qy, sheetH + 24, SHEET).finished.then(() => {
        if (open) return;
        delete sheet.dataset.open;
        delete scrim.dataset.open;
      });
    }
  };

  let stopDrag: VoidFunction | undefined;
  const arm = (): void => {
    stopDrag?.();
    stopDrag = undefined;
    if (preview || wide) return;
    // Outside the scope: this drag is re-armed on resize, and every drag() made inside a scope adds a
    // cleanup the scope keeps until it ends. stopDrag (also called by destroy) tears it down instead.
    scope.ignore(() => {
      stopDrag = drag(grab, {
        axis: 'y',
        y: qy,
        momentum: false,
        constraints: { top: 0, bottom: sheetH + 24 },
        elastic: { top: 0.12 },
        onStart: () => qy.stop(),
        onEnd: (_e, info) => {
          if (collapseFromRelease(info.offset.y, info.velocity.y, sheetH)) setOpen(false);
          else live.slot('q:y').animate(qy, 0, SHEET);
        },
      });
    });
  };

  function size(): void {
    const h = sheet.offsetHeight;
    if (h && h !== sheetH) {
      sheetH = h;
      arm();
    }
  }
  /** Sizes the sheet and, while it is shut, parks it below the view. */
  function measure(): void {
    size();
    if (!open || wide) qy.jump(home());
  }

  if (!preview) {
    tap({ scope, live }, closeBtn, 'tap:q-close', () => setOpen(false), { target: closeBtn.querySelector('svg') });
    tap({ scope, live }, shuffleBtn, 'tap:q-shuffle', () => {
      d.edit((s) => shuffled(s, Math.random), false);
    }, { target: shuffleBtn.querySelector('svg') });
    scrim.addEventListener('click', () => setOpen(false), { signal: d.signal });
  }

  sync();

  return {
    render() {
      let fresh: Row[] = [];
      live.slot('q:flow').layout(list, () => void (fresh = sync()), SHIFT).then(() => stagger_in(fresh), () => undefined);
    },
    openSheet: () => setOpen(true),
    closeSheet: () => setOpen(false),
    isSheetOpen: () => open,
    setWide(next) {
      wide = next;
      if (next) {
        open = false;
        delete sheet.dataset.open;
        delete scrim.dataset.open;
        qy.stop();
      }
      measure();
      arm();
    },
    measure,
    destroy() {
      stopDrag?.();
    },
  };
}
