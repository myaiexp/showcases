// Morph Clock: the progress ring around the numerals, drawn with DrawSVG
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import type { Live } from '../../shared/live.ts';

gsap.registerPlugin(DrawSVGPlugin);

const NS = 'http://www.w3.org/2000/svg';
const INSET = 7;

export interface Ring {
  svg: SVGSVGElement;
  /** Re-fits the track to the stage's pixel size. */
  fit(w: number, h: number): void;
  /** Sets how much of the ring is drawn, 0 to 1. */
  set(p: number): void;
  /** Pulses the whole ring, for a finished timer. */
  flash(): gsap.core.Timeline;
}

/** A stadium outline that starts at the top centre and runs clockwise. */
function stadium(w: number, h: number): string {
  const x0 = INSET, y0 = INSET, x1 = w - INSET, y1 = h - INSET;
  const r = Math.max(1, Math.min(34, (x1 - x0) / 2, (y1 - y0) / 2));
  const cx = w / 2;
  return `M${cx},${y0}H${x1 - r}A${r},${r} 0 0 1 ${x1},${y0 + r}V${y1 - r}A${r},${r} 0 0 1 ${x1 - r},${y1}H${x0 + r}A${r},${r} 0 0 1 ${x0},${y1 - r}V${y0 + r}A${r},${r} 0 0 1 ${x0 + r},${y0}H${cx}`;
}

export function createRing(host: HTMLElement, live: Live): Ring {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ring');
  svg.setAttribute('aria-hidden', 'true');
  const mk = (cls: string): SVGPathElement => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', cls);
    svg.append(p);
    return p;
  };
  const track = mk('ring-track');
  const flashPath = mk('ring-flash');
  const bar = mk('ring-bar');
  host.append(svg);

  let tween: gsap.core.Tween | null = null;
  let p = 0;
  let shown = -1;

  const api: Ring = {
    svg,
    fit(w, h) {
      if (w < 20 || h < 20) return;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const d = stadium(w, h);
      for (const path of [track, flashPath, bar]) path.setAttribute('d', d);
      // DrawSVG measures the path when a tween first renders, so a resized path gets a fresh paused tween scrubbed by progress
      tween?.kill();
      tween = live.add(
        gsap.fromTo(bar, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', ease: 'none', paused: true }),
      );
      shown = -1;
      api.set(p);
    },
    set(next) {
      p = Math.max(0, Math.min(1, next));
      if (!tween || Math.abs(p - shown) < 0.0004) return;
      shown = p;
      tween.progress(p);
    },
    flash() {
      const tl = gsap.timeline();
      tl.fromTo(flashPath, { opacity: 0, strokeWidth: 3 }, { opacity: 1, strokeWidth: 9, duration: 0.2, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(flashPath, { opacity: 0, strokeWidth: 3, duration: 0.4 });
      return live.add(tl);
    },
  };
  return api;
}
