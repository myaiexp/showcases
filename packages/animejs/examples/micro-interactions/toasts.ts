// Toast stack: four pooled toasts, three visible; createLayout reflows the stack as they come and go
import { animate, createLayout } from 'animejs';
import type { Ctx } from './channels.ts';

const POOL = 4;
const VISIBLE = 3;
const LIFE = 4600;
const LEAVE_MS = 900;
const MAX_PENDING = 3;

interface Slot {
  el: HTMLElement;
  title: HTMLElement;
  body: HTMLElement;
  bar: HTMLElement;
  state: 'idle' | 'live' | 'leaving';
  seq: number;
}

export interface Toasts {
  show(title: string, body: string): void;
  clear(): void;
  dispose(): void;
}

export function mountToasts(root: HTMLElement, ctx: Ctx, signal: AbortSignal): Toasts {
  const stack = root.querySelector<HTMLElement>('.mi-toasts')!;
  const slots: Slot[] = [...stack.querySelectorAll<HTMLElement>('.mi-toast')].slice(0, POOL).map((el) => ({
    el,
    title: el.querySelector<HTMLElement>('b')!,
    body: el.querySelector<HTMLElement>('.mi-toast-text span')!,
    bar: el.querySelector<HTMLElement>('.mi-toast-bar')!,
    state: 'idle',
    seq: 0,
  }));
  let seq = 0;
  const timers = new Set<number>();

  const layout = createLayout(stack, {
    duration: 420,
    ease: 'outExpo',
    enterFrom: { transform: 'translateX(46px) scale(.94)', opacity: 0, duration: 460, ease: 'out(3)' },
    leaveTo: { transform: 'translateX(54px) scale(.92)', opacity: 0, duration: 300, ease: 'inQuad' },
  });

  const pending: Array<[string, string]> = [];

  // A leaving toast's slot is freed when its layout animation completes. The timer is the
  // fallback for updates that get interrupted and for a hidden tab where the engine is paused.
  const release = (s: Slot): void => {
    if (s.state !== 'leaving') return;
    s.state = 'idle';
    const next = pending.shift();
    if (next) show(next[0], next[1]);
  };
  const hide = (s: Slot): void => {
    s.state = 'leaving';
    s.el.classList.add('is-hidden');
    ctx.ch.cancel(s);
    const id = window.setTimeout(() => {
      timers.delete(id);
      release(s);
    }, LEAVE_MS);
    timers.add(id);
  };

  const dismiss = (s: Slot): void => {
    if (s.state !== 'live') return;
    layout.update(() => hide(s), { onComplete: () => release(s) });
  };

  function show(title: string, body: string): void {
    const live = slots.filter((s) => s.state === 'live').sort((a, b) => a.seq - b.seq);
    const free = slots.find((s) => s.state === 'idle');
    if (!free) {
      // Every slot is busy: keep the toast for when one frees up (a few at most).
      if (pending.length < MAX_PENDING) pending.push([title, body]);
      return;
    }
    const oldest = live.length >= VISIBLE ? live[0] : undefined;
    free.title.textContent = title;
    free.body.textContent = body;
    free.state = 'live';
    free.seq = ++seq;
    layout.update(
      () => {
        if (oldest) hide(oldest);
        free.el.classList.remove('is-hidden');
        stack.prepend(free.el);
      },
      { onComplete: () => oldest && release(oldest) },
    );
    // The bar is the toast's life: when it runs out the toast dismisses itself.
    ctx.ch.play(
      free,
      animate(free.bar, { scaleX: [1, 0], duration: LIFE, ease: 'linear', onComplete: () => dismiss(free) }),
    );
  }

  const clear = (): void => {
    // Dismiss top to bottom, one reflow per toast, so the stack unzips instead of vanishing.
    const live = slots.filter((s) => s.state === 'live').sort((a, b) => b.seq - a.seq);
    live.forEach((s, i) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        dismiss(s);
      }, i * 150);
      timers.add(id);
    });
  };

  stack.addEventListener('click', (e) => {
    const x = (e.target as HTMLElement).closest('.mi-toast-x');
    const s = slots.find((slot) => slot.el === x?.closest('.mi-toast'));
    if (s) dismiss(s);
  }, { signal });

  return {
    show,
    clear,
    dispose: () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      pending.length = 0;
      layout.revert();
    },
  };
}
