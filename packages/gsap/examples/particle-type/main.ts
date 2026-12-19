// Particle Type: a swarm of Pixi sprites that forms words; PixiPlugin tweens, a Physics2D shatter, a pointer field
import { gsap } from 'gsap';
import { h } from '../../shared/ui.ts';
import { createLive } from '../../shared/live.ts';
import type { Mount } from '@/types.ts';
import { buildBar } from './controls.ts';
import { PALETTES, STYLES, WORDS } from './data.ts';
import { createField } from './field.ts';
import { createMotion } from './motion.ts';
import { createStage, particleCount } from './stage.ts';
import './style.css';

const mount: Mount = async (el, { preview, signal }) => {
  const root = h('div', 'pt-root', '', el);
  const host = h('div', preview ? 'pt-stage' : 'pt-stage pt-live', '', root);
  const live = createLive();
  let disposed = false;

  const stage = await createStage(host, particleCount(host.clientWidth, host.clientHeight), signal);
  if (!stage) {
    root.remove();
    return () => {};
  }
  // The stage size is read from the ResizeObserver, not from the DOM every frame
  let cur = { w: Math.max(1, host.clientWidth), h: Math.max(1, host.clientHeight) };
  const size = (): { w: number; h: number } => cur;
  const motion = createMotion(stage, live, size);
  const field = createField(stage, () => gsap.utils.clamp(48, 120, Math.min(size().w, size().h) * 0.2));

  // One loop over all sprites per frame: the field, then a single render
  let t = 0;
  const frame = (_time: number, deltaMs: number): void => {
    if (disposed) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    t += dt;
    field.tick(dt, t);
    stage.app.render();
  };
  gsap.ticker.add(frame);

  let n = 0;
  const nextWord = (): void => {
    n++;
    form(WORDS[n % WORDS.length]!);
  };
  const form = (word: string): void => {
    motion.go(word, motion.style);
  };

  let bar: ReturnType<typeof buildBar> | null = null;
  const setStyle = (i: number): void => {
    motion.go(motion.word || WORDS[0]!, STYLES[i]!);
    bar?.setStyle(i);
  };
  const setPalette = (i: number): void => {
    motion.setPalette(i);
    bar?.setPalette(motion.palette);
  };
  const typed = (text: string): void => {
    const word = text.trim().toUpperCase().slice(0, 10);
    if (word) form(word);
    else nextWord();
  };

  // Resize: the renderer follows at once, the word is resampled once the size settles
  let refit: ReturnType<typeof setTimeout> | undefined;
  const ro = new ResizeObserver(() => {
    const s = { w: Math.max(1, host.clientWidth), h: Math.max(1, host.clientHeight) };
    if (s.w === cur.w && s.h === cur.h) return;
    cur = s;
    stage.resize(s.w, s.h);
    root.classList.toggle('compact', root.clientWidth < 560);
    clearTimeout(refit);
    refit = setTimeout(() => !disposed && motion.refit(), 140);
  });
  ro.observe(host);
  root.classList.toggle('compact', root.clientWidth < 560);

  // Fonts first, so the sampled word is set in the real face (guarded against unmount)
  void document.fonts.ready.then(() => {
    if (disposed) return;
    motion.go(WORDS[0]!, preview ? 'bloom' : 'sweep');
    bar?.setStyle(STYLES.indexOf(motion.style));
    if (preview) {
      // Created outside any context and tracked by live: its callbacks would otherwise file every tween they start
      live.add(
        gsap
          .timeline({ repeat: -1, delay: 3 })
          .call(
            () => {
              n++;
              motion.go(WORDS[n % WORDS.length]!, STYLES[n % STYLES.length]!);
              if (n % 2 === 0) motion.setPalette(motion.palette + 1);
            },
            [],
            0,
          )
          .to({}, { duration: 3 }),
      );
    }
  });

  if (!preview) {
    bar = buildBar(root, { onWord: typed, onNext: nextWord, onStyle: setStyle, onPalette: setPalette });
    bar.setStyle(0);
    bar.setPalette(0);
    const on = (tg: EventTarget, type: string, fn: (e: Event) => void): void => tg.addEventListener(type, fn, { signal });

    // Pointer events on the canvas cover mouse, pen and touch alike
    const cv = stage.app.canvas;
    const at = (e: Event): void => {
      const p = e as PointerEvent;
      const r = cv.getBoundingClientRect();
      field.move(p.clientX - r.left, p.clientY - r.top, p.buttons > 0, p.pointerType === 'touch');
    };
    on(cv, 'pointermove', at);
    on(cv, 'pointerdown', at);
    on(cv, 'pointerleave', () => field.leave());
    on(cv, 'pointerup', (e) => ((e as PointerEvent).pointerType === 'touch' ? field.leave() : at(e)));
    on(cv, 'pointercancel', () => field.leave());

    // The piece takes the keys while it has focus; a click or tap anywhere in it focuses it
    root.tabIndex = 0;
    on(root, 'pointerdown', (e) => {
      if (!(e.target as Element).closest('input')) root.focus({ preventScroll: true });
    });
    on(root, 'keydown', (e) => {
      const k = e as KeyboardEvent;
      if (k.metaKey || k.ctrlKey || k.altKey) return;
      if (k.target === bar!.input) {
        // typing: only Enter does anything
        if (k.key === 'Enter') typed(bar!.input.value);
        return;
      }
      if (k.key >= '1' && k.key <= String(STYLES.length)) setStyle(Number(k.key) - 1);
      else if (k.key === 'p' || k.key === 'P') setPalette(motion.palette + 1);
      else return;
      k.preventDefault();
    });
  }

  return () => {
    disposed = true; // first: a pending fonts.ready callback and the ticker see it
    clearTimeout(refit);
    live.kill();
    motion.kill();
    gsap.ticker.remove(frame);
    ro.disconnect();
    stage.destroy();
    root.remove();
  };
};

export default mount;
