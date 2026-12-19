// The cart step: press steppers, swipe-to-remove drags, restore
import type { MotionValue } from 'motion';
import { ICONS, thumbSvg } from './art.ts';
import { MAX_QTY, PRODUCTS, PRODUCT_IDS, START_LINES, type ProductId } from './data.ts';
import { SPRING, q, type Env } from './env.ts';
import { clampQty, formatMoney, swipeDecision } from './logic.ts';

interface Row {
  id: ProductId;
  li: HTMLElement;
  fg: HTMLElement;
  /** The foreground's x: bound with styleEffect before drag(), so the drag moves it. */
  x: MotionValue<number>;
}

export interface Cart {
  bump(id: ProductId, by: 1 | -1): void;
  remove(id: ProductId): void;
  /** Puts back every removed row, with a layout animation. */
  restore(): void;
  /** Back to the starting bag, instantly (called while the cart is off screen). */
  reset(): void;
  /** Marks the first remaining row's thumbnail as the shared element. */
  markHero(): void;
}

const rowHtml = (id: ProductId): string => {
  const p = PRODUCTS[id];
  return `<div class="row-bg" aria-hidden="true"><span>Remove</span>${ICONS.close}</div>
    <div class="row-fg">
      <span class="thumb">${thumbSvg(id)}</span>
      <div class="info"><b>${p.name}</b><small>${p.note}</small></div>
      <div class="stepper" role="group" aria-label="${p.name} quantity">
        <button type="button" data-dir="-1" aria-label="One fewer ${p.name}">&minus;</button>
        <output aria-live="polite"></output>
        <button type="button" data-dir="1" aria-label="One more ${p.name}">+</button>
      </div>
      <span class="line-price"></span>
      <button type="button" class="x" data-remove aria-label="Remove ${p.name}">${ICONS.close}</button>
    </div>`;
};

export function createCart(env: Env, step: HTMLElement): Cart {
  const { M, doc, live, state, scope } = env;
  const list = q(step, '.rows');
  const empty = q(step, '.empty');
  const rows = new Map<ProductId, Row>();

  for (const id of PRODUCT_IDS) {
    const li = doc.createElement('li');
    li.className = 'row';
    li.dataset.id = id;
    li.dataset.rise = '';
    li.setAttribute('data-layout', '');
    li.innerHTML = rowHtml(id);
    const fg = q(li, '.row-fg');
    const x: MotionValue<number> = M.motionValue(0);
    // Effects first, then drag(): the gesture then moves these values.
    const stopX = M.styleEffect(fg, { x });
    const fade = M.mapValue(x, [-80, -6], [1, 0]);
    const stopBg = M.styleEffect(q(li, '.row-bg'), { opacity: fade });
    live.onDispose(() => {
      stopX();
      stopBg();
    });
    rows.set(id, { id, li, fg, x });
  }

  const lineOf = (id: ProductId) => state.lines.find((l) => l.id === id);
  const visible = (): Row[] => PRODUCT_IDS.filter((id) => lineOf(id)).map((id) => rows.get(id)!);

  const markHero = (): void => {
    const first = visible()[0];
    for (const r of rows.values()) {
      const t = q(r.li, '.thumb');
      if (r === first) t.setAttribute('data-hero', '');
      else t.removeAttribute('data-hero');
    }
  };

  const paint = (id: ProductId): void => {
    const r = rows.get(id)!;
    const line = lineOf(id);
    if (!line) return;
    q(r.li, 'output').textContent = String(line.qty);
    q(r.li, '.line-price').textContent = formatMoney(PRODUCTS[id].price * line.qty);
    const [less, more] = [...r.li.querySelectorAll<HTMLElement>('.stepper button')];
    less!.setAttribute('aria-disabled', String(line.qty <= 1));
    more!.setAttribute('aria-disabled', String(line.qty >= MAX_QTY));
  };

  /** Attaches the rows that are in the bag, in shelf order, and shows the empty state when none are. */
  const place = (): void => {
    list.replaceChildren(...visible().map((r) => r.li));
    empty.hidden = visible().length > 0;
    markHero();
  };

  const bump = (id: ProductId, by: 1 | -1): void => {
    const line = lineOf(id);
    if (!line) return;
    const next = clampQty(line.qty + by, MAX_QTY);
    if (next === line.qty) {
      // At a limit: a small shake of the number says so.
      live.slot(`qty-${id}:pop`).animate(q(rows.get(id)!.li, 'output'), { x: [0, by * 4, 0] }, { duration: 0.18 });
      return;
    }
    line.qty = next;
    paint(id);
    live.slot(`qty-${id}:pop`).animate(q(rows.get(id)!.li, 'output'), { scale: [1.35, 1] }, SPRING);
    env.changed();
  };

  const remove = (id: ProductId): void => {
    const i = state.lines.findIndex((l) => l.id === id);
    if (i < 0) return;
    state.lines.splice(i, 1);
    const r = rows.get(id)!;
    live.slot(`row-${id}:x`).animate(r.x, -(r.fg.offsetWidth || 320) - 40, { duration: 0.22, ease: 'easeIn' });
    live.slot(`row-${id}:fade`).animate(r.fg, { opacity: [1, 0] }, { duration: 0.22 });
    env.changed();
    // Once it has slid away, the layout update removes it and the rows below move up.
    live.after(0.24, () => {
      if (lineOf(id)) return;
      live.slot('rows:layout').layout(list, place, { type: 'spring', visualDuration: 0.4, bounce: 0.15 });
    });
  };

  const revive = (r: Row, line = START_LINES.find((l) => l.id === r.id)!): void => {
    if (!lineOf(r.id)) state.lines.push({ id: line.id, qty: line.qty });
    state.lines.sort((a, b) => PRODUCT_IDS.indexOf(a.id as ProductId) - PRODUCT_IDS.indexOf(b.id as ProductId));
    r.x.jump(0);
    live.slot(`row-${r.id}:fade`).animate(r.fg, { opacity: [0, 1] }, { duration: 0.3 });
    paint(r.id);
  };

  const restore = (): void => {
    live.slot('rows:layout').layout(
      list,
      () => {
        for (const r of rows.values()) if (!lineOf(r.id)) revive(r);
        place();
      },
      { type: 'spring', visualDuration: 0.45, bounce: 0.15 },
    );
    env.changed();
  };

  const reset = (): void => {
    state.lines.length = 0;
    for (const r of rows.values()) {
      const start = START_LINES.find((l) => l.id === r.id)!;
      state.lines.push({ ...start });
      revive(r, start);
      r.fg.style.opacity = '1';
    }
    place();
  };

  // Seed the paint; the full view adds the gestures.
  for (const id of PRODUCT_IDS) paint(id);
  place();

  if (!env.preview) {
    scope.run(() => {
      for (const r of rows.values()) {
        const id = r.id;
        M.drag(r.fg, {
          axis: 'x',
          constraints: { left: -600, right: 0 },
          elastic: { left: 0.1, right: 0.25 },
          momentum: false,
          onEnd: (_e, info) => {
            if (swipeDecision(info.offset.x, info.velocity.x) === 'remove') remove(id);
            else live.slot(`row-${id}:x`).animate(r.x, 0, SPRING);
          },
        });
        for (const btn of r.li.querySelectorAll<HTMLElement>('.stepper button')) {
          const by = Number(btn.dataset.dir) as 1 | -1;
          // The first step happens at press start, held presses repeat (press.md; hold and repeat are in the d.ts).
          M.press(
            btn,
            () => {
              bump(id, by);
              live.slot(`btn-${id}:${by}`).animate(btn, { scale: 0.88 }, { type: 'spring', visualDuration: 0.15, bounce: 0.2 });
              return {
                onRepeat: () => bump(id, by),
                onComplete: () => live.slot(`btn-${id}:${by}`).animate(btn, { scale: 1 }, SPRING),
              };
            },
            { hold: 0.45, repeat: 0.09 },
          );
        }
      }
    });
    list.addEventListener('click', (e) => {
      const hit = (e.target as Element).closest<HTMLElement>('[data-remove]');
      if (hit) remove(hit.closest<HTMLElement>('.row')!.dataset.id as ProductId);
    });
    q(step, '[data-act="restore"]').addEventListener('click', restore);
  }

  return { bump, remove, restore, reset, markHero };
}
