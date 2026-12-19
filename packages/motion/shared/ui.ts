// Full-view control panel (buttons, sliders, selects, readouts) and the trap list
//
// Traps for Motion examples (add to this list when you hit a new one):
// - Clean up with scopeMotion(el, setup): selectors resolve inside `el`, and scope.cancel()
//   stops every animate/scroll/inView/hover/press/drag/delay/animateLayout it collected.
//   It does NOT stop styleEffect/attrEffect/svgEffect/propEffect, nor setTimeout/setInterval,
//   nor work started after an `await`. Cancel effects yourself; use delay() or scope.bind().
// - animateLayout keeps a projection node (and its element) on a page-wide root until a later layout
//   update removes the element, and scope.cancel() does not release it: call releaseLayout(el) from
//   shared/release-layout.ts in cleanup, after scope.cancel().
// - delay() inside a scope is collected, so a card loop `const tick = () => { ...; delay(tick, 2) }`
//   started in setup stops with the scope.
// - Gestures have no pointer in a card: script them with shared/pointer.ts (`loopGesture`), which
//   queues every scripted gesture on the page, because drag/press/pinch listen on window and
//   would steer each other.
// - animateView() uses document.startViewTransition, which snapshots the whole page and runs one
//   transition at a time. Run it inside shared/frame.ts (an iframe with its own Motion) only;
//   shared/view.ts (viewStage) sets that up. The d.ts types `await animateView(...)` as void, but it
//   resolves to playback controls. Under interrupt: 'immediate' the interrupted promises never settle.
// - scopeMotion matchMedia and window-level resize()/scroll() read the window: use the iframe too.
// - CSS is global; no @keyframes (the build fails). Animate with Motion.
// - A card must not fetch or play sound. A reference card is about 260x200; a showcase card is
//   about 560x320 (full width x 320 on a phone). stageHost/viewStage size for reference cards;
//   a showcase sizes its own hosts from `el` (docs/showcases.md, "Card").
// - The full view's mount element is display:block (`.sc-stage-full > .sc-mount`, specificity 0,2,0).
//   To centre content there, write `&&& { display: flex; flex-direction: column; align-items: center; }`
//   as the first rule inside the example's scoped block.
// - animate(obj, { v: target }) is skipped as already finished when target equals the current value.
//   That includes type: 'inertia', which ignores the target: pass any value that differs (current + 1).
// - Timelines: call() callbacks do not run on seek(), `time =` or `progress =`, only while playing
//   (playTo() counts). add/move/remove apply on the next microtask, so `duration` read right after
//   still has the old value. reverse() toggles direction; use playTo(0) / playTo(duration) to close.
// - A single-value target can fail to animate from a CSS-set start (opacity: 0 in style.css): give
//   the first animation explicit [from, to] keyframes.
// - SVG shapes animated with rotate get `transform-box: fill-box`, so `transform-origin` is relative to the
//   shape's own box: a clock hand drawn from the centre up rotates correctly with `transform-origin: 50% 100%`.
// - svgEffect's rotate/scale write `transform-box: fill-box` but SVG shapes default to `transform-origin: 0 0`
//   (the top-left of that box), so a gear orbits its corner. Give the shape `transform-origin: 50% 50%` in CSS.
// - attrEffect only re-cases aria*/data* keys: write other attribute names as the DOM has them ('stroke-dashoffset'),
//   and its values must be motion values (a plain number is a type error: set it with setAttribute).
// - inView/resize callbacks and delay() fired from them run outside the scope: wrap them with s.bind(...).
// - frame.read/update/render callbacks are not collected by a scope: cancelFrame() them in cleanup.
// - A scope cannot restart itself after stop()/cancel(): drive a card loop that stops a demo scope
//   from a second, outer scopeMotion with delay().
// - Window-level resize(cb) does not call back on registration (the element form does): call it once yourself.
// - animate(motionValue, 1) is skipped when the value is already 1: jump() it back before replaying.
// - The exported `scroll()` option type omits `trackContentSize` (scroll.md documents it): cast the options.
// - Scripted gestures (loopGesture) run one at a time page-wide, so with many cards on screen each card
//   moves only once per cycle (~20 s). pointer.ts rejects a script when its card unmounts; before that, a
//   script awaiting an animation that a cancelled scope had stopped blocked every other card for good.
//   Still: do not `await animate(...)` in a script, use `g.wait()`. For a flick (drag momentum needs release
//   velocity) use `g.flick`, since `g.drag` eases to a stop. Hover scripts use `g.enter` / `g.leave`
//   (pass 'touch' to emulate the fake hover after a tap).
// - press(): `hold` makes the press succeed only after the hold, so a plain click cancels. For a stepper do the
//   first step in the start callback and the rest in `onRepeat`. A press-end function and a handlers object
//   (`onHold`, `onComplete`, `onRepeat`) are both valid returns.
// - A drag `constraints` element is measured at drag() and at resize, not live. Options are fixed at drag()
//   time: to change one from a control, stop the drag and call drag() again inside scope.run().
// - Timeline playTo() keeps its stop point until the playhead crosses it, and play() does not clear it: after a
//   playTo is interrupted (pause, scrub), a later play() still stops there. Only another playTo() replaces it.
// - Not verified that `motion/mini` animations join a scope: keep their controls and stop() them yourself.

import * as core from '@/ui/controls.ts';

export interface Panel {
  el: HTMLElement;
  button(label: string, fn: () => void): HTMLButtonElement;
  slider(label: string, opts: { min: number; max: number; step: number; value: number }, fn: (v: number) => void): HTMLInputElement;
  select<T extends string>(label: string, options: readonly T[], value: T, fn: (v: T) => void): HTMLSelectElement;
  toggle(label: string, value: boolean, fn: (v: boolean) => void): HTMLInputElement;
  readout(label: string, initial?: string): (v: string | number) => void;
  /** Removes every listener the panel added. */
  dispose(): void;
}

/** Appends a panel to `parent`. Every listener is removed by `dispose()`. */
export function panel(parent: HTMLElement): Panel {
  const ac = new AbortController();
  const el = document.createElement('div');
  el.className = 'motion-panel';
  Object.assign(el.style, { display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', justifyContent: 'center', alignItems: 'center', marginTop: 'var(--space-3)' });
  parent.append(el);

  // Core controls land in the panel; keep the panel's own label spacing and a raw readout.
  const tidy = (wrap: HTMLLabelElement): void => {
    Object.assign(wrap.style, { display: 'inline-flex', gap: 'var(--space-1)', alignItems: 'center', fontSize: '0.8rem', color: 'var(--fg-2)' });
    const out = wrap.querySelector('output');
    if (out) out.style.minWidth = '3ch';
  };
  const { signal } = ac;

  return {
    el,
    button(label, onClick) {
      return core.button(el, { label, onClick, signal });
    },
    slider(label, o, fn) {
      const c = core.slider(el, { ...o, label, format: String, onInput: fn, signal });
      tidy(c.wrap);
      return c.input;
    },
    select(label, options, value, fn) {
      const c = core.select<(typeof options)[number]>(el, {
        label,
        options: options.map((o) => ({ value: o, label: o })),
        value,
        onChange: fn,
        signal,
      });
      tidy(c.wrap);
      return c.input;
    },
    toggle(label, value, fn) {
      const c = core.toggle(el, { label, checked: value, onChange: fn, signal });
      tidy(c.wrap);
      return c.input;
    },
    readout(label, initial = '') {
      const v = document.createElement('code');
      v.textContent = initial;
      const wrap = document.createElement('span');
      Object.assign(wrap.style, { fontSize: '0.8rem', color: 'var(--fg-2)' });
      wrap.append(`${label} `, v);
      el.append(wrap);
      return (x) => {
        v.textContent = String(x);
      };
    },
    dispose: () => ac.abort(),
  };
}

/** A one-line explanation under the stage, shown in the full view only. */
export function hint(parent: HTMLElement, text: string): HTMLElement {
  const p = document.createElement('p');
  Object.assign(p.style, { margin: 'var(--space-2) 0 0', fontSize: '0.8rem', color: 'var(--fg-3)', textAlign: 'center', maxWidth: '36rem' });
  p.textContent = text;
  parent.append(p);
  return p;
}
