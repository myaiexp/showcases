// Record Crate: the detail view, where a sleeve Flips in, its vinyl slides out and a Draggable scratches it
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { SplitText } from 'gsap/SplitText';
import type { Live } from '../../shared/live.ts';
import { labelColors } from './art.ts';
import { trackTime, type RecordInfo } from './data.ts';

gsap.registerPlugin(Flip, Draggable, InertiaPlugin, SplitText);

/** Tonearm angles in degrees: parked beside the record, and resting in the groove. */
const ARM_PARK = -12;
const ARM_PLAY = 27;

export interface Detail {
  isOpen(): boolean;
  /** True while a sleeve is flying in or out. */
  moving(): boolean;
  open(rec: RecordInfo, sleeve: HTMLElement): void;
  close(): void;
  layout(): void;
  destroy(): void;
}

interface Opts {
  shop: HTMLElement;
  preview: boolean;
  live: Live;
  ctx: gsap.Context;
}

const q = <T extends Element>(root: Element, sel: string): T => root.querySelector<T>(sel)!;

export function createDetail({ shop, preview, live, ctx }: Opts): Detail {
  const root = document.createElement('div');
  root.className = 'detail';
  root.innerHTML = `<div class="d-back"></div>
    <div class="d-stage"><div class="d-slot"></div>
      <div class="d-wrap"><div class="d-disc"><div class="d-spin"><div class="d-label"><span class="d-lg"></span><span class="d-la"></span></div></div></div><div class="d-sheen"></div></div>
      <div class="d-arm"><i class="d-bar"></i><i class="d-head"></i></div></div>
    <div class="d-info">
      <div class="d-top"><button class="d-close" type="button" aria-label="Close record">×</button><p class="d-kicker"></p><h2 class="d-title"></h2><p class="d-artist"></p></div>
      <ol class="d-tracks"></ol>${preview ? '' : '<p class="d-hint">Drag the record to scratch it</p>'}</div>`;
  shop.append(root);

  const back = q<HTMLElement>(root, '.d-back');
  const slot = q<HTMLElement>(root, '.d-slot');
  const wrap = q<HTMLElement>(root, '.d-wrap');
  const disc = q<HTMLElement>(root, '.d-disc');
  const spinEl = q<HTMLElement>(root, '.d-spin');
  const arm = q<HTMLElement>(root, '.d-arm');
  const info = q<HTMLElement>(root, '.d-info');
  const tracks = q<HTMLElement>(root, '.d-tracks');
  const top = q<HTMLElement>(root, '.d-top');
  const hint = root.querySelector<HTMLElement>('.d-hint');

  let state: 'closed' | 'opening' | 'open' | 'closing' = 'closed';
  let size = 200;
  let slide = 0.5;
  let token = 0;
  let dead = false;
  let cover: HTMLElement | null = null;
  let home: HTMLElement | null = null;
  let openTl: gsap.core.Timeline | undefined;
  let split: SplitText | undefined;
  let spin!: gsap.core.Tween;

  // Long-lived: the endless spin and the scratch Draggable belong to the context
  ctx.add(() => {
    spin = gsap.to(spinEl, { rotation: 360, duration: 1.8, ease: 'none', repeat: -1, paused: true });
    if (preview) return;
    Draggable.create(disc, {
      type: 'rotation',
      inertia: true,
      onPress: () => {
        gsap.killTweensOf(spin);
        spin.pause();
      },
      // A press with no throw never completes one, so release resumes it directly
      onRelease() {
        if (!this.isThrowing) resume();
      },
      onThrowComplete: resume,
    });
  });

  /** Ease the platter back up to speed; every press and throw lands here. */
  function resume(): void {
    if (state !== 'open' && state !== 'opening') return;
    spin.timeScale(0).play();
    live.add(gsap.to(spin, { timeScale: 1, duration: 1.4, ease: 'power2.in' }));
  }

  const layout = (): void => {
    const w = shop.clientWidth;
    const h = shop.clientHeight;
    const pad = w < 420 ? 12 : 18;
    const stacked = w < 520;
    // Narrow layouts slide the record almost clear of the sleeve so most of the disc can be grabbed
    slide = stacked ? 0.9 : 0.5;
    size = stacked ? Math.min((w - pad * 2) / (1 + slide), (h - pad * 2) * 0.46) : Math.min((w * 0.56 - pad) / (1 + slide), h - pad * 2 - 8);
    size = Math.max(90, Math.floor(size));
    root.classList.toggle('is-stacked', stacked);
    root.style.setProperty('--s', `${size}px`);
    root.style.setProperty('--pad', `${pad}px`);
    root.style.setProperty('--k', String(slide));
    if (state === 'open') gsap.set(wrap, { x: size * slide });
  };

  function fill(r: RecordInfo): void {
    const [ground, ink] = labelColors(r);
    root.style.setProperty('--label', ground);
    root.style.setProperty('--label-ink', ink);
    q(root, '.d-kicker').textContent = `${r.genre} · ${r.year}`;
    q(root, '.d-title').textContent = r.title;
    q(root, '.d-artist').textContent = r.artist;
    q(root, '.d-lg').textContent = r.genre;
    q(root, '.d-la').textContent = r.artist;
    tracks.replaceChildren(
      ...r.tracks.map((t, i) => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="nm"></span><span class="tm">${trackTime(r.seed, i)}</span>`;
        q(li, '.nm').textContent = t;
        return li;
      }),
    );
  }

  /** Reveals the track names line by line, once the webfont is in so the lines are real. */
  function revealTracks(tok: number): void {
    void document.fonts.ready.then(() => {
      if (dead || tok !== token) return;
      tracks.style.visibility = 'visible';
      split = SplitText.create(tracks.querySelectorAll('.nm'), {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => live.add(gsap.from(self.lines, { yPercent: 115, duration: 0.6, stagger: 0.07, ease: 'power3.out' })),
      });
      live.add(gsap.from(tracks.querySelectorAll('.n, .tm'), { opacity: 0, duration: 0.5, stagger: 0.05 }));
    });
  }

  function open(r: RecordInfo, sleeve: HTMLElement): void {
    if (state !== 'closed') return;
    state = 'opening';
    token++;
    home = q<HTMLElement>(sleeve, '.art');
    cover = q<HTMLElement>(sleeve, '.cover');
    fill(r);
    tracks.style.visibility = 'hidden';
    const snap = Flip.getState(cover);
    root.classList.add('is-open');
    layout();
    slot.append(cover);
    gsap.set(wrap, { x: 0, opacity: 0 });
    gsap.set(arm, { rotation: ARM_PARK, opacity: 0 });
    gsap.set(back, { opacity: 0 });
    live.add(Flip.from(snap, { duration: 0.75, ease: 'power3.inOut', scale: true, zIndex: 6 }));

    const tok = token;
    const tl = gsap.timeline({ onComplete: () => void (state = 'open') });
    tl.to(back, { opacity: 1, duration: 0.45 }, 0)
      .from(top.children, { opacity: 0, y: 14, duration: 0.5, stagger: 0.08 }, 0.4)
      .set(wrap, { opacity: 1 }, 0.6)
      .to(wrap, { x: size * slide, duration: 0.9, ease: 'power3.out' }, 0.6)
      .to(arm, { opacity: 1, duration: 0.2 }, 0.9)
      .to(arm, { rotation: ARM_PLAY, duration: 1, ease: 'power2.inOut' }, 1)
      .call(() => revealTracks(tok), [], 0.8)
      .call(resume, [], 1.5);
    if (hint) tl.from(hint, { opacity: 0, duration: 0.5 }, 1.6);
    openTl = live.add(tl);
  }

  function close(): void {
    if (state !== 'open' && state !== 'opening') return;
    if (state === 'opening') {
      if (cover) Flip.killFlipsOf(cover);
      openTl?.progress(1);
    }
    state = 'closing';
    token++;
    split?.revert();
    split = undefined;
    gsap.killTweensOf([spin, disc]);
    const done = (): void => {
      root.classList.remove('is-open');
      gsap.set([wrap, arm, back, info], { clearProps: 'all' });
      spin.pause().timeScale(1);
      state = 'closed';
    };
    const tl = gsap.timeline();
    tl.to(arm, { rotation: ARM_PARK, duration: 0.5, ease: 'power2.inOut' }, 0)
      .to(spin, { timeScale: 0, duration: 0.5, ease: 'power2.out' }, 0)
      .to(info, { opacity: 0, duration: 0.3 }, 0)
      .to(wrap, { x: 0, duration: 0.55, ease: 'power3.inOut' }, 0.35)
      .to(back, { opacity: 0, duration: 0.4 }, 0.35)
      .to([wrap, arm], { opacity: 0, duration: 0.15 }, 0.85)
      .call(
        () => {
          if (!cover || !home) return done();
          const snap = Flip.getState(cover);
          home.append(cover);
          live.add(Flip.from(snap, { duration: 0.7, ease: 'power3.inOut', scale: true, zIndex: 6, onComplete: done }));
        },
        [],
        0.9,
      );
    live.add(tl);
  }

  return {
    isOpen: () => state === 'open' || state === 'opening',
    moving: () => state === 'opening' || state === 'closing',
    open,
    close,
    layout,
    destroy() {
      dead = true;
      token++;
      split?.revert();
      root.remove();
    },
  };
}
