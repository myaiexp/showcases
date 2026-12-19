// The message list: insertion with a shared-layout flight, the 40-message cap, bottom pinning and the typing row
import { buildRec, type Rec } from './bubble.ts';
import { LAYOUT, SPRING, type Ctx, type Hooks } from './ctx.ts';
import { CAP, type Convo, type Msg } from './logic.ts';
import { buildTyping } from './typing.ts';

export interface Thread {
  /** The scrolling element: rows sit in a bottom-anchored column. */
  scroller: HTMLElement;
  /** Rebuilds the list for a conversation, with no animation. */
  load(convo: Convo): void;
  /** Adds a message. `ghost` is the composer's copy that flies into it; `during` runs inside the same layout update. */
  add(msg: Msg, opts?: { ghost?: HTMLElement; during?: () => void }): void;
  setTyping(on: boolean): void;
  rec(id: number): Rec | undefined;
  /** The newest message from me (true) or from the friend (false). */
  last(mine: boolean): Msg | undefined;
  pin(): void;
  /** Whether the reader is at (or near) the end of the list. */
  nearEnd(): boolean;
  /** Messages and rows currently held, for tests. */
  readonly counts: { recs: number; rows: number };
}

const FLIGHT = { type: 'spring', visualDuration: 0.52, bounce: 0.2 } as const;

export function createThread(ctx: Ctx, scroller: HTMLElement, hooks: Hooks): Thread {
  const { live } = ctx;
  const recs = new Map<number, Rec>();
  const typing = buildTyping(live);
  let who = '';
  let typingOn = false;
  let order: Msg[] = [];
  // Bubbles built in this thread; ids are not consecutive, so slot keys come from this instead.
  let seq = 0;
  let loaded = false;

  const pin = (): void => {
    scroller.scrollTop = scroller.scrollHeight;
  };
  const nearEnd = (): boolean => scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 90;

  const make = (msg: Msg): Rec => {
    // Gestures are created outside the scope (ignore), so a bubble's gestures never pile up in it.
    const rec = ctx.scope.ignore(() => buildRec(msg, msg.mine ? 'You' : who, ctx, hooks, seq++));
    recs.set(msg.id, rec);
    order.push(msg);
    return rec;
  };

  // Removing the focused row would drop focus to the body: hand it to a neighbour that can take it.
  const keepFocus = (row: HTMLElement | undefined): void => {
    const at = document.activeElement;
    if (!at || (row ? !row.contains(at) : !scroller.contains(at))) return;
    const next = row?.nextElementSibling?.querySelector<HTMLElement>('.ct-bub');
    next?.focus({ preventScroll: true });
    if (document.activeElement === at) ctx.root.focus({ preventScroll: true });
  };

  const trim = (): void => {
    while (recs.size > CAP) {
      const [id, rec] = recs.entries().next().value!;
      rec.destroy();
      keepFocus(rec.row);
      rec.row.remove();
      recs.delete(id);
      order = order.filter((m) => m.id !== id);
    }
  };

  // Resets recs, state and the list's DOM; load() runs it inside a layout update once rows have been animated.
  const clear = (): void => {
    recs.forEach((r) => r.destroy());
    recs.clear();
    order = [];
    typing.stop();
    typingOn = false;
    scroller.replaceChildren(Object.assign(document.createElement('div'), { className: 'ct-pad' }));
  };
  live.onDispose(clear);

  return {
    scroller,
    load(convo) {
      const fill = (): void => {
        keepFocus(undefined);
        clear();
        who = convo.name;
        for (const msg of convo.msgs) scroller.append(make(msg).row);
        if (convo.typing) {
          typingOn = true;
          scroller.append(typing.el);
          typing.start();
        }
        pin();
      };
      // Rows that went through a layout update leave only inside one, or Motion keeps holding them.
      if (!loaded) fill();
      else live.slot(LAYOUT).layout(ctx.root, fill, { duration: 0 });
      loaded = true;
    },
    add(msg, opts = {}) {
      const rec = make(msg);
      const stick = Boolean(opts.ghost) || nearEnd();
      const arriving = !msg.mine;
      if (arriving) typingOn = false;
      live.slot(LAYOUT)
        .layout(
          ctx.root,
          () => {
            opts.ghost?.remove();
            opts.during?.();
            if (arriving && typing.el.isConnected) {
              typing.stop();
              typing.el.remove();
            }
            // A message I send while the friend is typing lands above the typing bubble.
            scroller.insertBefore(rec.row, typing.el.isConnected ? typing.el : null);
            trim();
            if (stick) pin();
            if (arriving) live.slot(`${rec.key}:in`).animate(rec.card, { opacity: [0, 1], scale: [0.8, 1], x: [-16, 0] }, { type: 'spring', bounce: 0.3, visualDuration: 0.45 });
          },
          SPRING,
        )
        .shared(`m-${msg.id}`, FLIGHT);
    },
    setTyping(on) {
      if (on === typingOn) return;
      typingOn = on;
      const stick = nearEnd();
      live.slot(LAYOUT).layout(
        ctx.root,
        () => {
          if (on) {
            scroller.append(typing.el);
            typing.start();
            if (stick) pin();
          } else {
            typing.stop();
            typing.el.remove();
          }
        },
        SPRING,
      );
    },
    rec: (id) => recs.get(id),
    last: (mine) => [...order].reverse().find((m) => m.mine === mine),
    pin,
    nearEnd,
    get counts() {
      return { recs: recs.size, rows: scroller.children.length };
    },
  };
}
