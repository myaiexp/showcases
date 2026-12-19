// Departures: a split-flap airport board with a simulated clock and a route detail strip
import { gsap } from 'gsap';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { Board } from './board.ts';
import { applyVars, buildChrome, type Chrome } from './chrome.ts';
import { clockText, type Lang } from './data.ts';
import { Detail } from './detail.ts';
import { measure, sameStructure, type Layout } from './layout.ts';
import { Sim } from './sim.ts';
import './style.css';

const mount: Mount = (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'db';
  el.append(root);

  const live = createLive();
  let sim: Sim | null = null;
  let layout: Layout | null = null;
  let board!: Board;
  let chrome!: Chrome;
  let detail: Detail | undefined;
  let lang: Lang = 'en';
  let selected: number | null = null;
  let raf = 0;

  const rowEl = (): HTMLElement | null => (selected === null ? null : (board.rowOf(selected)?.el ?? null));
  const markSelected = (): void => {
    for (const r of board.rows) r.el.classList.toggle('sel', r.flight !== null && r.flight.id === selected && !r.retiring);
  };
  const showDetail = (): void => {
    const f = sim?.flights.find((x) => x.id === selected);
    if (f && detail) detail.show(f, lang, sim!.now, rowEl());
  };
  const closeDetail = (): void => detail?.hide(rowEl());

  const setClock = (flap: boolean): void => {
    const t = clockText(sim!.now);
    chrome.clock.forEach((c, i) => (flap ? c.flap(t[i] ?? '0', 0, 4) : c.show(t[i] ?? '0')));
  };

  // The clock advances a minute at a time; each step may slip a flight
  const sync = (): void => {
    board.sync((gone) => {
      if (selected !== null && gone.includes(selected)) {
        closeDetail();
        selected = null;
      }
      markSelected();
    });
    markSelected();
    detail?.update(lang, sim!.now);
  };
  const tick = (): void => {
    sim!.now += 1;
    if (Math.random() < (preview ? 0.22 : 0.08)) sim!.delayOne();
    setClock(true);
    sync();
  };
  const advance = (minutes: number): void => {
    sim!.now += minutes;
    setClock(true);
    sync();
  };

  // Everything long-lived sits in the context: the clock. Per-input tweens go through `live`.
  const ctx = gsap.context(() => {
    gsap.to({}, { duration: preview ? 0.5 : 0.8, repeat: -1, ease: 'none', onRepeat: () => ctx.ignore(tick) });
  }, el);

  let foot: Chrome['foot'];
  const build = (L: Layout): void => {
    live.kill();
    if (board) board.destroy();
    detail?.destroy();
    root.replaceChildren();
    layout = L;
    if (!sim) sim = new Sim(L.rows, preview);
    else sim.resize(L.rows);
    chrome = buildChrome(root, L, preview, live, lang);
    board = new Board(chrome.board, L, live, sim, lang);
    foot = chrome.foot;
    setClock(false);
    board.fill();
    if (!preview) {
      detail = new Detail(root, live, () => closeDetail());
      if (selected !== null && !sim.flights.some((f) => f.id === selected)) selected = null;
      markSelected();
      bindControls();
    }
  };

  const bindControls = (): void => {
    if (!foot) return;
    const setLang = (next: Lang): void => {
      if (next === lang) return;
      lang = next;
      board.setLang(lang);
      chrome.setLang(lang);
      detail?.update(lang, sim!.now);
    };
    foot.en.addEventListener('click', () => setLang('en'), { signal });
    foot.fi.addEventListener('click', () => setLang('fi'), { signal });
    foot.hour.addEventListener('click', () => advance(60), { signal });
  };

  const fit = (): void => {
    raf = 0;
    const next = measure(el.clientWidth || 560, el.clientHeight || 320, preview);
    if (sameStructure(layout, next)) {
      // Same rows and cells (a phone's URL bar, a few pixels of width): reflow, keep the board and the open strip
      layout = next;
      applyVars(root, next);
      return;
    }
    build(next);
  };
  fit();
  const ro = new ResizeObserver(() => {
    if (!raf) raf = requestAnimationFrame(fit);
  });
  ro.observe(el);

  if (!preview) {
    // Rows: tap or click selects and opens
    root.addEventListener(
      'click',
      (e) => {
        const row = e.target instanceof Element ? e.target.closest('.row') : null;
        const hit = board.rows.find((r) => r.el === row && !r.retiring);
        if (!hit?.flight) return;
        if (selected === hit.flight.id && detail?.isOpen) {
          closeDetail();
          return;
        }
        selected = hit.flight.id;
        markSelected();
        showDetail();
      },
      { signal },
    );

    // Keys belong to the board: it takes focus when pressed, never the document
    root.tabIndex = 0;
    root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal });
    root.addEventListener(
      'keydown',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.target instanceof Element && e.target.closest('button, input, select, textarea')) return;
        const live_ = board.ordered.filter((r) => !r.retiring && r.flight);
        const at = live_.findIndex((r) => r.flight?.id === selected);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          const to = at < 0 ? 0 : Math.max(0, Math.min(live_.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)));
          selected = live_[to]?.flight?.id ?? null;
          markSelected();
          if (detail?.isOpen) showDetail();
        } else if (e.key === 'Enter') {
          if (selected === null) selected = live_[0]?.flight?.id ?? null;
          markSelected();
          showDetail();
        } else if (e.key === 'Escape') {
          if (detail?.isOpen) closeDetail();
          else {
            selected = null;
            markSelected();
          }
        } else return;
        e.preventDefault();
      },
      { signal },
    );
  }

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    live.kill();
    ctx.revert();
    board.destroy();
    detail?.destroy();
    root.remove();
  };
};

export default mount;
