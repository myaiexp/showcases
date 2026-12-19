// "Lock all doors": a press with a 1.2 s hold fills a ring; release early and it springs back
import { mapValue, motionValue, press, stagger, styleEffect, svgEffect } from 'motion';
import type { Ctx } from './ctx.ts';
import { LOCK } from './icons.ts';
import { allLocked, LOCK_HOLD, ringFill } from './model.ts';
import type { RoomValues } from './values.ts';

export interface LockAll {
  /** Locks (or unlocks) every door, the lock icons moving in a stagger. */
  setAll(locking: boolean): void;
  /** The card's version of a hold: the ring fills by itself, then the doors move. */
  demo(locking: boolean): void;
  /** Redraws the label and settles the ring after a scene or a hand changed a door. */
  refresh(): void;
}

/** Builds the button into `parent`. `onChange` runs after any door's state changed. */
export function buildLockAll(parent: HTMLElement, rooms: RoomValues[], ctx: Ctx, onChange: () => void): LockAll {
  const { live } = ctx;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sh-lockall';
  btn.innerHTML = `
    <span class="sh-ringbox">
      <svg viewBox="0 0 48 48" aria-hidden="true"><circle class="sh-ring-bg" cx="24" cy="24" r="21"/><circle class="sh-ring" cx="24" cy="24" r="21"/></svg>
      ${LOCK}
    </span>
    <span class="sh-lock-text"><b></b><small></small></span>`;
  parent.append(btn);
  const label = btn.querySelector<HTMLElement>('b')!;
  const hint = btn.querySelector<HTMLElement>('small')!;
  const ring = btn.querySelector<SVGCircleElement>('.sh-ring')!;
  const icon = btn.querySelector<SVGElement>('.sh-lock')!;

  const fill = motionValue(allLocked(rooms.map((r) => r.locked)) ? 1 : 0);
  const tint = mapValue(fill, [0, 1], ['#ffb454', '#7be3a6']);
  live.onDispose(svgEffect(ring, { pathLength: fill, stroke: tint }));
  live.onDispose(styleEffect(icon as unknown as HTMLElement, { color: tint }));
  live.onDispose(() => [fill, tint].forEach((v) => v.destroy()));

  const locks = (): boolean => allLocked(rooms.map((r) => r.locked));
  const SPRING = { type: 'spring', bounce: 0.4, visualDuration: 0.5 } as const;

  const setAll = (locking: boolean): void => {
    rooms.forEach((r, i) => {
      r.locked = locking;
      live.slot(`lock-${i}`).animate(r.lock, locking ? 0 : 1, { ...SPRING, delay: stagger(0.12)(i, rooms.length) });
    });
    onChange();
  };

  const refresh = (): void => {
    const done = locks();
    label.textContent = done ? 'Unlock all doors' : 'Lock all doors';
    hint.textContent = `Hold ${LOCK_HOLD} s`;
    live.slot('lock:ring').animate(fill, done ? 1 : 0, { type: 'spring', bounce: 0.2, visualDuration: 0.45 });
  };
  refresh();

  if (ctx.preview) {
    return {
      setAll,
      refresh,
      demo(locking) {
        live.slot('lock:ring').animate(fill, locking ? 1 : 0, { duration: LOCK_HOLD, ease: 'linear' });
        live.after(LOCK_HOLD, () => setAll(locking));
      },
    };
  }

  // The ring follows onHold's 0..1 progress; onActive fires the moment the hold is reached, so the doors
  // move while the finger is still down. Letting go early gives success false and the ring springs back.
  ctx.scope.run(() => {
    press(
      btn,
      () => {
        const wasLocked = locks();
        let done = false;
        live.slot('lock:btn').animate(btn, { scale: 0.96 }, { type: 'spring', bounce: 0.2, visualDuration: 0.2 });
        // Storing a finished stub on the slot stops a ring spring still running, so onHold owns the fill.
        live.slot('lock:ring').track({ stop: () => undefined, finished: Promise.resolve() });
        return {
          onHold: (p) => fill.set(ringFill(p, wasLocked)),
          onActive: () => {
            done = true;
            setAll(!wasLocked);
          },
          onComplete: () => {
            live.slot('lock:btn').animate(btn, { scale: 1 }, { type: 'spring', bounce: 0.5, visualDuration: 0.35 });
            if (!done) live.slot('lock:ring').animate(fill, wasLocked ? 1 : 0, { type: 'spring', bounce: 0.35, visualDuration: 0.5 });
          },
        };
      },
      { hold: LOCK_HOLD },
    );
  });

  return { setAll, refresh, demo: () => undefined };
}
