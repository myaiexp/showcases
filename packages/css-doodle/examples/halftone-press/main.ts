// Halftone press: a screen-printed gig poster, three spot inks printed through rotated dot screens
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { Mount } from '@/types.ts';
import { cardStep, clamp01, layout, lightFromPointer, pressCode, type PressState } from './halftone.ts';
import { createPanel, type Panel } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  const state: PressState = { ink: 0, screen: stage.preview ? 0 : 1, misreg: 1, light: [0.3, 0.7], w: 400, h: 540 };
  if (stage.preview) Object.assign(state, cardStep(0), { screen: 1 });

  const poster = document.createElement('div');
  poster.className = 'hp-poster';
  stage.root.append(poster);
  const press = stage.doodle('@grid: 1 / 100%;', { parent: poster, className: 'hp-press' });
  const sun = document.createElement('button');
  sun.type = 'button';
  sun.className = 'hp-sun';
  sun.setAttribute('aria-label', 'Light: drag to move, arrow keys nudge');

  let panel: Panel | undefined;
  let dirty = true;
  let now = 0;
  let sizeAt = -1; // frame time of the last size change, or -1 when none is waiting
  let compiled = '';
  let fade = 0;
  const RESIZE_QUIET = 200;

  // Moves the poster box at once; the print keeps its old compile (scaled by CSS) until a quiet moment.
  const place = (): { w: number; h: number } => {
    const box = layout(stage.width, stage.height, stage.preview);
    const p = box.poster;
    poster.style.cssText = `left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px`;
    stage.root.classList.toggle('hp-side', box.side);
    stage.root.classList.toggle('hp-narrow', !box.side && stage.width < 480);
    if (panel) {
      const s = panel.el.style;
      if (box.side) {
        s.left = `${p.x + p.w + 24}px`;
        s.right = '18px';
        s.top = '50%';
        s.bottom = 'auto';
        s.transform = 'translateY(-50%)';
      } else {
        s.left = '12px';
        s.right = '12px';
        s.top = 'auto';
        s.bottom = '8px';
        s.transform = 'none';
      }
    }
    return { w: p.w, h: p.h };
  };
  const moveSun = (): void => {
    sun.style.left = `${state.light[0] * 100}%`;
    sun.style.top = `${(1 - state.light[1]) * 100}%`;
    poster.style.setProperty('--lx', `${state.light[0] * 100}%`);
    poster.style.setProperty('--ly', `${(1 - state.light[1]) * 100}%`);
  };
  // Every control only marks the state dirty; the frame loop recompiles at most once a frame,
  // and only when a compiled input differs from the last compile.
  const touch = (): void => {
    dirty = true;
    panel?.mark({ ...state });
  };
  const apply = (): void => {
    const box = place();
    state.w = box.w;
    state.h = box.h;
    moveSun();
    const key = JSON.stringify([state.w, state.h, state.ink, state.screen, state.misreg, state.light]);
    if (key !== compiled) {
      compiled = key;
      stage.setCode(press, pressCode(state));
    }
    fade = now + 450; // the live light overlay fades once the new print has landed
  };
  stage.frame((t) => {
    now = t;
    if (sizeAt >= 0) {
      place();
      if (t - sizeAt >= RESIZE_QUIET) {
        sizeAt = -1;
        dirty = true;
      }
    }
    if (fade && t >= fade && !drag.on) {
      fade = 0;
      poster.classList.remove('hp-live');
    }
    if (!dirty) return;
    dirty = false;
    apply();
  });
  stage.onResize(() => {
    sizeAt = now;
  });
  const drag = { on: false };

  if (stage.preview) {
    let n = 0;
    stage.every(3600, () => {
      n += 1;
      Object.assign(state, cardStep(n));
      touch();
    });
  } else {
    panel = createPanel(
      stage.root,
      {
        ink: (i) => ((state.ink = i), touch()),
        screen: (i) => ((state.screen = i), touch()),
        misreg: (i) => ((state.misreg = i), touch()),
      },
      stage.signal,
    );
    panel.mark(state);
    const glow = document.createElement('div');
    glow.className = 'hp-glow';
    poster.append(glow, sun);
    // The light handle: pointer capture on the DOM handle, recompile on release only.
    const follow = (e: PointerEvent): void => {
      state.light = lightFromPointer(e.clientX, e.clientY, poster.getBoundingClientRect());
      moveSun();
      poster.classList.add('hp-live');
    };
    sun.addEventListener('pointerdown', (e) => {
      drag.on = true;
      poster.classList.add('hp-live');
      sun.setPointerCapture(e.pointerId);
      sun.classList.add('hp-held');
      e.preventDefault();
    }, { signal: stage.signal });
    sun.addEventListener('pointermove', (e) => drag.on && follow(e), { signal: stage.signal });
    const release = (e: PointerEvent): void => {
      if (!drag.on) return;
      drag.on = false;
      sun.classList.remove('hp-held');
      if (e.type === 'pointerup') follow(e);
      touch(); // a cancel keeps the last good position; an unchanged light skips the compile
    };
    sun.addEventListener('pointerup', release, { signal: stage.signal });
    sun.addEventListener('pointercancel', release, { signal: stage.signal });
    // A tap on the poster drops the light there.
    poster.addEventListener('click', (e) => {
      if (e.target === sun) return;
      state.light = lightFromPointer(e.clientX, e.clientY, poster.getBoundingClientRect());
      poster.classList.add('hp-live');
      touch();
    }, { signal: stage.signal });
    const nudge = (e: KeyboardEvent): void => {
      const d: Record<string, [number, number]> = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] };
      const v = d[e.key];
      if (!v) return;
      e.preventDefault();
      state.light = [clamp01(state.light[0] + v[0]), clamp01(state.light[1] + v[1])];
      poster.classList.add('hp-live');
      touch();
    };
    sun.addEventListener('keydown', nudge, { signal: stage.signal });
  }

  return stage.dispose;
};

export default mount;
