// Lumen: a desk-lamp product page; one master timeline, scrubbed by its own scroller or looped in a card
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { buildCopy, CHAPTERS, splitHeadings } from './copy.ts';
import { buildLamp } from './lamp.ts';
import { buildRail } from './rail.ts';
import { AT, DURATION, LABELS, buildTimeline } from './timeline.ts';
import './style.css';
import './copy.css';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText, DrawSVGPlugin, MorphSVGPlugin);

/** Scroll distance per timeline second, as a fraction of the piece's height. */
const PER_SECOND = 0.14;

const div = (cls: string, parent?: Element): HTMLDivElement => {
  const d = document.createElement('div');
  d.className = cls;
  parent?.append(d);
  return d;
};

const mount: Mount = (el, { preview, signal }) => {
  const root = div('lm', el);
  const lamp = buildLamp();
  const copy = buildCopy();
  const art = div('lm-art');
  div('lm-wash', art);
  art.append(lamp.svg);
  const stage = div('lm-stage');
  const brand = div('lm-brand', stage);
  brand.innerHTML = '<b>LUMEN</b><span>Arc 02</span>';
  stage.append(art, copy.root);

  // Full view: a scroller holding a tall track and the sticky stage. The card has only the stage.
  const scroller = div('lm-scroll');
  const track = div('lm-track', scroller);
  if (preview) {
    root.append(stage);
  } else {
    track.append(stage);
    root.append(scroller);
  }

  const live = createLive();
  let ctx: gsap.Context | undefined;
  let st: ScrollTrigger | undefined;
  let disposed = false;
  let size = { w: 0, h: 0 };
  let resizeTimer = 0;
  let jump: gsap.core.Tween | undefined;

  const chapterScroll = (i: number): number => {
    const c = CHAPTERS[i];
    return c && st ? st.labelToScroll(c.id) : 0;
  };
  const nearest = (progress: number): number => {
    let best = 0;
    CHAPTERS.forEach((c, i) => {
      if (Math.abs(AT[c.id] / DURATION - progress) < Math.abs(AT[CHAPTERS[best]?.id ?? 'hero'] / DURATION - progress)) best = i;
    });
    return best;
  };

  // The rail jumps with a ScrollTo tween: per-input, so it lives outside the context and replaces the last one
  const goToLabel = (label: string): void => {
    if (!st) return;
    jump?.kill();
    const y = st.labelToScroll(label);
    const dist = Math.abs(y - scroller.scrollTop);
    jump = live.add(gsap.to(scroller, { scrollTo: { y, autoKill: true }, duration: Math.min(1.8, 0.5 + dist / 1400), ease: 'power2.inOut' }));
  };
  const goTo = (i: number): void => goToLabel(CHAPTERS[i]?.id ?? 'hero');
  const step = (dir: number): void => {
    if (!st) return;
    const here = scroller.scrollTop;
    const ys = CHAPTERS.map((_, i) => chapterScroll(i));
    const target = dir > 0 ? ys.findIndex((y) => y > here + 8) : ys.findLastIndex((y) => y < here - 8);
    if (target >= 0) goTo(target);
  };

  const rail = preview ? undefined : buildRail(goTo, signal);
  if (rail) root.append(rail.el);
  if (!preview) {
    const shadeLabels = ['shades', 'pendant', 'saucer'];
    copy.chips.forEach((chip, i) => chip.addEventListener('click', () => goToLabel(shadeLabels[i] ?? 'shades'), { signal }));
  }

  /** Lays the piece out for its current size, then (re)builds the split text, the timeline and its controller. */
  const assemble = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    size = { w, h };
    root.dataset.narrow = w < 520 ? 'true' : 'false';
    root.style.setProperty('--lm-h', `${h}px`);
    const progress = st?.progress ?? 0;
    jump?.kill();
    st?.kill();
    ctx?.revert();
    st = undefined;
    if (!preview) {
      const total = Math.round(h * (1 + DURATION * PER_SECOND));
      track.style.height = `${total}px`;
      scroller.scrollTop = progress * (total - h);
    }
    let tl: gsap.core.Timeline | undefined;
    ctx = gsap.context(() => {
      tl = buildTimeline({ lamp, copy, lines: splitHeadings(copy), narrow: w < 520 });
      if (preview) {
        // The card plays the timeline forward and back on one repeating controller
        const ctrl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1.4, delay: 0.5 });
        let prev: number | keyof typeof AT = 0;
        for (const name of LABELS) {
          const from = typeof prev === 'number' ? 0 : AT[prev];
          ctrl.add(tl.tweenFromTo(prev, name, { duration: Math.max(1.4, (AT[name] - from) * 0.4), ease: 'power1.inOut' }));
          ctrl.to({}, { duration: 1.1 });
          prev = name;
        }
        return;
      }
      tl.progress(progress);
    }, el);
    // The trigger lives outside the context: its snap tweens are created by callbacks and would otherwise pile up in it
    if (!preview && tl) {
      st = ScrollTrigger.create({
        animation: tl,
        scroller,
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        snap: { snapTo: 'labelsDirectional', duration: { min: 0.25, max: 0.9 }, delay: 0.12, ease: 'power1.inOut' },
        onUpdate: (self) => rail?.setActive(nearest(self.progress)),
      });
      rail?.setActive(nearest(progress));
    }
  };

  // Split text must wait for the webfont, or its lines come back empty
  let ro: ResizeObserver | undefined;
  void document.fonts.ready.then(() => {
    if (disposed) return;
    assemble();
    // The lamp draws itself: the first scroll is the hero chapter's own intro
    if (!preview && scroller.scrollTop < 4) goTo(0);
    ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (disposed || (el.clientWidth === size.w && el.clientHeight === size.h)) return;
        if (el.clientWidth !== size.w || preview) {
          assemble();
          return;
        }
        // Only the height changed: re-lay the track out and refresh this piece's own trigger
        size = { w: el.clientWidth, h: el.clientHeight };
        root.style.setProperty('--lm-h', `${size.h}px`);
        track.style.height = `${Math.round(size.h * (1 + DURATION * PER_SECOND))}px`;
        st?.refresh();
      }, 120);
    });
    ro.observe(el);
  });

  if (!preview) {
    // The piece takes the keys while it has focus; a click or tap anywhere in it focuses it
    el.tabIndex = 0;
    el.style.outline = 'none';
    el.addEventListener('pointerdown', () => el.focus({ preventScroll: true }), { signal });
    el.addEventListener(
      'keydown',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey || !st) return;
        if (e.key === 'PageDown' || e.key === 'ArrowDown' || e.key === 'ArrowRight') step(1);
        else if (e.key === 'PageUp' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') step(-1);
        else if (e.key === 'Home') goTo(0);
        else if (e.key === 'End') goTo(CHAPTERS.length - 1);
        else return;
        e.preventDefault();
      },
      { signal },
    );
  }

  return () => {
    disposed = true;
    window.clearTimeout(resizeTimer);
    jump = undefined;
    live.kill();
    st?.kill();
    ctx?.revert();
    ro?.disconnect();
    el.removeAttribute('tabindex');
    el.style.outline = '';
    root.remove();
  };
};

export default mount;
