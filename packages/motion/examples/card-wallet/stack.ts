// The card stack: slot springs, fan, select, flip, drag and tap gestures
import { drag, mapValue, motionValue, press, styleEffect, transformValue, type MotionValue } from 'motion';
import { faces } from './cards.ts';
import { CARDS, type CardDef } from './data.ts';
import { IDLE, type Ctx } from './ctx.ts';
import { bringToFront, cardLean, cardScale, cardY, cardZ, fanFromDrag, isTap, settleFan, shadeAt, slotOf } from './logic.ts';

export interface CardView {
  def: CardDef;
  id: string;
  /** Slot in the stack: layered wrappers so each concern owns one element's transform. */
  el: HTMLElement;
  pay: HTMLElement;
  tilt: HTMLElement;
  flipEl: HTMLElement;
  /** Fractional slot, 0 at the front; springs when the order changes. */
  pos: MotionValue<number>;
  /** The flip, 0 front up, 180 back up. */
  angle: MotionValue<number>;
  flipped: boolean;
}

export interface Stack {
  views: CardView[];
  fan: MotionValue<number>;
  size: { cw: number; ch: number };
  front(): CardView;
  select(id: string): void;
  setFan(open: boolean): void;
  isOpen(): boolean;
  flip(id?: string): void;
  resize(cw: number, ch: number): void;
}

export interface StackEvents {
  onSelect(id: string, previous: string): void;
  onFan(open: boolean): void;
}

const SLOT_SPRING = { type: 'spring', bounce: 0.25, visualDuration: 0.55 } as const;
const FAN_SPRING = { type: 'spring', bounce: 0.2, visualDuration: 0.55 } as const;
const FLIP_SPRING = { type: 'spring', bounce: 0.2, visualDuration: 0.7 } as const;

/** Builds the cards into `stage` and binds their values. Gestures only outside a card (`ctx.preview`). */
export function createStack(stage: HTMLElement, ctx: Ctx, events: StackEvents): Stack {
  const { live, preview } = ctx;
  const height = motionValue(150);
  const fan = motionValue(0);
  const lean = transformValue(() => cardLean(fan.get()));
  live.onDispose(() => [height, fan, lean].forEach((v) => v.destroy()));
  let order = CARDS.map((c) => c.id);
  let open = false;
  const size = { cw: 240, ch: 150 };

  const views: CardView[] = CARDS.map((def) => {
    const el = document.createElement('div');
    el.className = 'cw-card';
    el.dataset.id = def.id;
    el.innerHTML = `<div class="cw-pay"><div class="cw-tilt"><div class="cw-flip">${faces(def)}</div></div></div>`;
    if (!preview) {
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `${def.bank} ${def.product}, card ending ${def.last4}. Press to bring to the front`);
    }
    stage.append(el);
    const slot = slotOf(order, def.id);
    el.toggleAttribute('data-front', slot === 0);
    const pos = motionValue(slot);
    const angle = motionValue(0);
    const flipEl = el.querySelector<HTMLElement>('.cw-flip')!;

    // Each card's y, depth and scale follow its slot and the fan; the cards behind darken by mapValue of the slot.
    const y = transformValue(() => cardY(pos.get(), fan.get(), height.get()));
    const z = transformValue(() => cardZ(pos.get(), fan.get()));
    const scale = transformValue(() => cardScale(pos.get(), fan.get()));
    const dim = mapValue(pos, [0, 3], [0, 0.55]);
    const shade = transformValue(() => shadeAt(dim.get(), fan.get()));
    live.onDispose(styleEffect(el, { y, z, scale, rotateX: lean }));
    live.onDispose(styleEffect(flipEl, { rotateY: angle }));
    live.onDispose(styleEffect(Array.from(el.querySelectorAll<HTMLElement>('.cw-shade')), { opacity: shade }));
    live.onDispose(() => [pos, angle, y, z, scale, dim, shade].forEach((v) => v.destroy()));

    return {
      def,
      id: def.id,
      el,
      pay: el.querySelector<HTMLElement>('.cw-pay')!,
      tilt: el.querySelector<HTMLElement>('.cw-tilt')!,
      flipEl,
      pos,
      angle,
      flipped: false,
    };
  });
  const byId = (id: string): CardView => views.find((v) => v.id === id)!;

  const setFan = (to: boolean): void => {
    open = to;
    stage.dataset.open = String(to);
    live.slot('wallet:fan').animate(fan, to ? 1 : 0, FAN_SPRING);
    events.onFan(to);
  };

  const select = (id: string): void => {
    const previous = order[0]!;
    if (open) setFan(false);
    if (id === previous) return;
    order = bringToFront(order, id);
    for (const v of views) {
      const slot = slotOf(order, v.id);
      v.el.toggleAttribute('data-front', slot === 0);
      live.slot(`card-${v.id}:pos`).animate(v.pos, slot, SLOT_SPRING);
    }
    events.onSelect(id, previous);
  };

  const flip = (id: string = order[0]!): void => {
    const v = byId(id);
    v.flipped = !v.flipped;
    live.slot(`card-${id}:flip`).animate(v.angle, v.flipped ? 180 : 0, FLIP_SPRING);
  };

  if (!preview) {
    // Dragging the stack down fans it. The drag never moves the stage (zero constraints): only its offset is read.
    const reach = (): number => height.get() * 0.55;
    let base: 0 | 1 = 0;
    ctx.scope.run(() => {
      drag(stage, {
        axis: 'y',
        constraints: { top: 0, bottom: 0 },
        elastic: 0,
        momentum: false,
        onStart: () => {
          base = open ? 1 : 0;
          live.slot('wallet:fan').track(IDLE);
        },
        onMove: (_e, info) => fan.set(fanFromDrag(base, info.offset.y, reach())),
        onEnd: (_e, info) => setFan(settleFan(fan.get(), info.velocity.y, reach())),
      });
      // A tap brings a card forward; a press that moved was the fan drag, so it only counts when it stayed put.
      const tap = (target: HTMLElement, act: () => void): void => {
        press(target, (_el, down) => {
          const x0 = down.clientX;
          const y0 = down.clientY;
          return (up, info) => {
            if (info.success && isTap(up.clientX - x0, up.clientY - y0)) act();
          };
        });
      };
      for (const v of views) {
        tap(v.el, () => select(v.id));
        for (const corner of v.el.querySelectorAll<HTMLElement>('.cw-flipbtn')) tap(corner, () => flip(v.id));
      }
    });
  }

  return {
    views,
    fan,
    size,
    front: () => byId(order[0]!),
    select,
    setFan,
    isOpen: () => open,
    flip,
    resize(cw, ch) {
      size.cw = cw;
      size.ch = ch;
      stage.style.setProperty('--cw', `${cw}px`);
      stage.style.setProperty('--ch', `${ch}px`);
      height.set(ch);
    },
  };
}
