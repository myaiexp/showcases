// Pocket Reader: a story paginated whole, turned by swipe, tap, key or scrubber
import type { Mount } from "@/types.ts";
import { loadFonts } from "../../shared/fonts.ts";
import { createBars, type Bars } from "./bars.ts";
import { BOOK, CHAPTERS, TITLE } from "./book.ts";
import { attachTurning } from "./gestures.ts";
import {
  chapterStarts,
  pageOf,
  paginate,
  posOfPage,
  type Page,
  type Pos,
} from "./paginate.ts";
import { Reader, type Geom } from "./reader.ts";
import { typeFor } from "./type.ts";
import "./style.css";

const SIZES = [14, 15, 16, 17, 18, 20, 22, 24];
const THEMES = ["paper", "sepia", "night"];
const PREVIEW_SIZES = [15, 19];

const mount: Mount = async (el, { preview, signal }) => {
  await loadFonts();
  if (signal.aborted) return () => {};

  const root = document.createElement("div");
  root.className = preview ? "pr-root pr-preview" : "pr-root";
  root.tabIndex = 0;
  root.dataset.theme = "paper";
  root.setAttribute("aria-label", `${TITLE}, an e-reader`);
  el.append(root);
  const reader = new Reader(root);

  let sizeIdx = preview ? 0 : el.clientHeight < 400 ? 1 : 3;
  const px = (): number =>
    preview ? PREVIEW_SIZES[sizeIdx]! : SIZES[sizeIdx]!;
  let themeIdx = 0;
  let pages: Page[] = [];
  let cur = 0;
  let pos: Pos = { para: 0, item: 0, offset: 0 };
  let geom: Geom | null = null;
  let size = { w: 0, h: 0 };
  const cache = new Map<string, Page[]>();
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number): number => {
    const t = window.setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
    return t;
  };

  const geometry = (w: number, h: number): Geom => {
    const top = preview ? 10 : 34;
    const bottom = preview ? 26 : 46;
    const cols = w >= 640 ? 2 : 1;
    const pageW = w / cols;
    const t = typeFor(px());
    const margin = pageW < 420 ? 24 : 44;
    const textW = Math.max(
      160,
      Math.min(Math.round(pageW - 2 * margin), t.px * 34),
    );
    const room = Math.max(t.lh * 3, h - top - bottom);
    const textH = Math.floor(room / t.lh) * t.lh;
    return {
      W: w,
      H: h,
      cols,
      pageW,
      textW,
      textH,
      x0: Math.round((pageW - textW) / 2),
      top: top + Math.floor((room - textH) / 2),
      px: t.px,
      lh: t.lh,
    };
  };

  const step = (): number => geom?.cols ?? 1;

  // The tiny counter of the preview, or the real bars.
  let tiny: HTMLElement | null = null;
  let bars: Bars | null = null;
  let hideTimer = 0;
  const keepUp = (): void => {
    clearTimeout(hideTimer);
    timers.delete(hideTimer);
    if (bars?.visible()) hideTimer = later(() => bars?.hide(), 3600);
  };
  const reveal = (): void => {
    bars?.show();
    keepUp();
  };

  const align = (i: number): number => {
    const c = Math.max(0, Math.min(pages.length - 1, i));
    return c - (c % step());
  };

  const paint = (): void => {
    reader.render(pages, cur);
    const shown = Math.min(pages.length, cur + (geom?.cols ?? 1));
    if (tiny) tiny.textContent = `${cur + 1} / ${pages.length}`;
    bars?.update({
      chapter: CHAPTERS[pages[cur]?.chapter ?? 0]!.title,
      cur,
      shown,
      count: pages.length,
      starts: chapterStarts(pages),
      canSmaller: sizeIdx > 0,
      canLarger: sizeIdx < SIZES.length - 1,
    });
  };

  const goto = (i: number): void => {
    cur = align(i);
    pos = posOfPage(pages[cur]!);
    paint();
  };

  /** Paginates the whole book at the current size and text box, then returns to the stored position. */
  const repaginate = (): void => {
    if (!geom) return;
    const key = `${px()}|${geom.textW}|${geom.textH}`;
    let list = cache.get(key);
    if (!list) {
      if (cache.size >= 8) cache.clear();
      list = paginate(BOOK, { w: geom.textW, h: geom.textH }, typeFor(px()));
      cache.set(key, list);
    }
    pages = list;
    cur = align(pageOf(pages, pos));
    paint();
  };

  const relayout = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w === 0 || h === 0 || (w === size.w && h === size.h)) return;
    size = { w, h };
    geom = geometry(w, h);
    reader.configure(geom);
    repaginate();
  };

  const turning = attachTurning({
    stage: reader.stage,
    strip: reader.strip,
    root,
    width: () => size.w,
    has: (dir) => (dir > 0 ? cur + step() < pages.length : cur > 0),
    commit: (dir) => goto(cur + dir * step()),
    tap: (zone) => {
      if (zone === 0) {
        if (bars?.visible()) bars.hide();
        else reveal();
      } else turning.turn(zone);
    },
  });

  const resize = (delta: number): void => {
    const next = Math.max(0, Math.min(SIZES.length - 1, sizeIdx + delta));
    if (next === sizeIdx || !geom || turning.busy()) return;
    sizeIdx = next;
    geom = geometry(size.w, size.h);
    reader.configure(geom);
    repaginate();
    reveal();
  };
  const cycleTheme = (): void => {
    themeIdx = (themeIdx + 1) % THEMES.length;
    root.dataset.theme = THEMES[themeIdx];
    reveal();
  };

  if (preview) {
    tiny = document.createElement("div");
    tiny.className = "pr-tiny";
    root.append(tiny);
  } else {
    bars = createBars(root, TITLE, {
      smaller: () => resize(-1),
      larger: () => resize(1),
      theme: cycleTheme,
      scrub: (page) => {
        if (turning.busy()) return;
        goto(page);
        keepUp();
      },
      touched: keepUp,
    });
    hideTimer = later(() => bars?.hide(), 3600);
  }

  const onKey = (e: KeyboardEvent): void => {
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLButtonElement ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    const k = e.key;
    if (turning.busy() && (k === "Home" || k === "End")) return;
    if (k === "ArrowRight" || k === "PageDown" || k === " ") turning.turn(1);
    else if (k === "ArrowLeft" || k === "PageUp") turning.turn(-1);
    else if (k === "Home") goto(0);
    else if (k === "End") goto(pages.length - 1);
    else if (k === "+" || k === "=") resize(1);
    else if (k === "-") resize(-1);
    else if (k === "t") cycleTheme();
    else return;
    e.preventDefault();
    keepUp();
  };
  if (!preview) root.addEventListener("keydown", onKey);

  relayout();
  const ro = new ResizeObserver(relayout);
  ro.observe(el);

  // The preview reads itself: a page turns every 2.5 s, and every fourth turn the type size steps.
  let fade: Animation | null = null;
  if (preview) {
    let turns = 0;
    const tick = (): void => {
      turns++;
      if (turns % 4 === 0) {
        sizeIdx = 1 - sizeIdx;
        geom = geometry(size.w, size.h);
        reader.configure(geom);
        fade?.cancel();
        fade = reader.stage.animate([{ opacity: 0.2 }, { opacity: 1 }], {
          duration: 400,
          easing: "ease-out",
        });
        repaginate();
      } else if (cur + step() < pages.length) turning.turn(1);
      else goto(0);
      later(tick, 2500);
    };
    later(tick, 2500);
  }

  return () => {
    ro.disconnect();
    turning.destroy();
    fade?.cancel();
    timers.forEach(clearTimeout);
    timers.clear();
    root.removeEventListener("keydown", onKey);
    bars?.destroy();
    root.remove();
  };
};

export default mount;
