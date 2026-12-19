// Detail strip: Flip opens it from the row, DrawSVG draws the route, a plane flies it
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Flip } from 'gsap/Flip';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { Live } from '../../shared/live.ts';
import { AIRPORTS, HOME, clockText, distanceKm, durationMin, eff, pretty, remark, route, statusOf, type Flight, type Lang } from './data.ts';

gsap.registerPlugin(Flip, DrawSVGPlugin, MotionPathPlugin);

const NS = 'http://www.w3.org/2000/svg';
const T = {
  en: { dep: 'DEPARTS', gate: 'GATE', time: 'FLIGHT TIME', dist: 'DISTANCE', close: 'Close' },
  fi: { dep: 'LÄHTÖ', gate: 'PORTTI', time: 'LENTOAIKA', dist: 'MATKA', close: 'Sulje' },
};

const h = (tag: string, cls: string, parent?: Element, text = ''): HTMLElement => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  parent?.append(e);
  return e;
};
const s = (tag: string, attrs: Record<string, string>, parent: Element): SVGElement => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent.append(e);
  return e;
};

export class Detail {
  readonly el: HTMLElement;
  isOpen = false;
  flight: Flight | null = null;
  private readonly info: HTMLElement;
  private readonly no: HTMLElement;
  private readonly to: HTMLElement;
  private readonly pill: HTMLElement;
  private readonly stats: Record<'dep' | 'gate' | 'time' | 'dist', { k: HTMLElement; v: HTMLElement }>;
  private readonly close: HTMLButtonElement;
  private readonly map: HTMLElement;
  private readonly svg: SVGSVGElement;
  private routeTl: gsap.core.Timeline | null = null;

  private readonly root: HTMLElement;
  private readonly live: Live;

  constructor(root: HTMLElement, live: Live, onClose: () => void) {
    this.root = root;
    this.live = live;
    this.el = h('div', 'strip', root);
    this.info = h('div', 'info', this.el);
    const head = h('div', 'head', this.info);
    this.no = h('span', 'no', head);
    this.pill = h('span', 'pill', head);
    this.to = h('div', 'to', this.info);
    const grid = h('div', 'stats', this.info);
    const mk = (): { k: HTMLElement; v: HTMLElement } => {
      const box = h('div', 'stat', grid);
      return { k: h('span', 'k', box), v: h('span', 'v', box) };
    };
    this.stats = { dep: mk(), gate: mk(), time: mk(), dist: mk() };
    this.map = h('div', 'map', this.el);
    this.svg = document.createElementNS(NS, 'svg');
    this.map.append(this.svg);
    this.close = h('button', 'x', this.el, '×') as HTMLButtonElement;
    this.close.type = 'button';
    this.close.addEventListener('click', onClose);
  }

  private fill(f: Flight, lang: Lang, now: number): void {
    const a = AIRPORTS[f.dest]!;
    const km = distanceKm(HOME, a);
    const m = durationMin(km);
    this.no.textContent = f.no;
    this.to.textContent = `${HOME.code} → ${a.code}   ${a[lang]}`;
    this.pill.textContent = remark(statusOf(f, now), lang);
    this.pill.dataset.st = statusOf(f, now);
    const t = T[lang];
    this.close.setAttribute('aria-label', t.close);
    for (const key of ['dep', 'gate', 'time', 'dist'] as const) this.stats[key].k.textContent = t[key];
    this.stats.dep.v.textContent = pretty(clockText(eff(f)));
    this.stats.gate.v.textContent = f.gate;
    this.stats.time.v.textContent = `${Math.floor(m / 60)} H ${String(m % 60).padStart(2, '0')} MIN`;
    this.stats.dist.v.textContent = `${Math.round(km).toLocaleString('en').replace(',', ' ')} KM`;
  }

  /** Draws the route for the open flight into the map and flies the plane along it. */
  private drawRoute(f: Flight): void {
    this.routeTl?.kill();
    const w = Math.max(80, this.map.clientWidth);
    const hh = Math.max(50, this.map.clientHeight);
    const r = route(HOME, AIRPORTS[f.dest]!, w, hh);
    this.svg.replaceChildren();
    this.svg.setAttribute('viewBox', `0 0 ${w} ${hh}`);
    s('path', { d: r.d, class: 'ghost' }, this.svg);
    const arc = s('path', { d: r.d, class: 'arc' }, this.svg);
    for (const [pt, code] of [
      [r.from, HOME.code],
      [r.to, AIRPORTS[f.dest]!.code],
    ] as const) {
      s('circle', { cx: String(pt[0]), cy: String(pt[1]), r: '3.5', class: 'dot' }, this.svg);
      const label = s('text', { x: String(pt[0]), y: String(pt[1] + 16), class: 'code', 'text-anchor': 'middle' }, this.svg);
      label.textContent = code;
    }
    const plane = s('path', { class: 'plane', d: 'M9 0 L1 -2.4 L-3 -8 L-5.5 -8 L-3.6 -2 L-8 -1.6 L-9.5 -4 L-11.5 -4 L-10 0 L-11.5 4 L-9.5 4 L-8 1.6 L-3.6 2 L-5.5 8 L-3 8 L1 2.4 Z' }, this.svg);
    // Starts after the strip's Flip (0.6 s) has finished; the plane rests on the arc's end before fading
    const dur = 2.2;
    gsap.set(plane, { opacity: 0, scale: 1.4 });
    // One looping timeline: the arc draws as the plane flies it, then both start over
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.5, delay: 0.7 });
    tl.fromTo(arc, { drawSVG: '0%' }, { drawSVG: '100%', duration: dur, ease: 'power1.inOut' }, 0)
      .to(plane, { opacity: 1, duration: 0.15 }, 0)
      .to(plane, { duration: dur, ease: 'power1.inOut', motionPath: { path: arc as SVGPathElement, align: arc as SVGPathElement, alignOrigin: [0.5, 0.5], autoRotate: true } }, 0)
      .to(plane, { opacity: 0, duration: 0.3 }, dur + 1.2);
    this.routeTl = this.live.add(tl);
  }

  private rowBox(row: HTMLElement | null): Record<string, string> {
    const a = this.root.getBoundingClientRect();
    const b = row?.getBoundingClientRect();
    const px = (n: number): string => `${Math.round(n)}px`;
    return {
      left: px(b ? b.left - a.left : 0),
      top: px(b ? b.top - a.top : a.height / 2),
      width: px(b ? b.width : a.width),
      height: px(b ? b.height : 10),
      right: 'auto',
      bottom: 'auto',
      opacity: '0',
    };
  }

  private setBox(box: Record<string, string> | null): void {
    for (const k of ['left', 'top', 'width', 'height', 'right', 'bottom', 'opacity']) this.el.style.removeProperty(k);
    if (box) Object.assign(this.el.style, box);
  }

  /** Docks the strip at the bottom, or at the top when the row is in the lower half so it is not covered. */
  private dock(row: HTMLElement | null): void {
    if (!row) return;
    const a = this.root.getBoundingClientRect();
    const b = row.getBoundingClientRect();
    this.el.classList.toggle('up', b.top - a.top + b.height / 2 > a.height / 2);
  }

  /** Opens the strip for a flight, growing it out of the row, or swaps to another flight when open. */
  show(f: Flight, lang: Lang, now: number, row: HTMLElement | null): void {
    this.flight = f;
    this.fill(f, lang, now);
    const inner = [...this.info.children, this.map];
    const reveal = (delay: number): void => {
      this.live.add(gsap.fromTo(inner, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, delay, stagger: 0.07 }));
    };
    if (this.isOpen) {
      this.dock(row);
      this.drawRoute(f);
      reveal(0);
      return;
    }
    Flip.killFlipsOf(this.el);
    this.setBox(this.rowBox(row));
    const state = Flip.getState(this.el, { props: 'opacity' });
    this.setBox(null);
    this.dock(row);
    this.el.classList.add('open');
    this.isOpen = true;
    this.drawRoute(f);
    this.live.add(Flip.from(state, { duration: 0.6, ease: 'power3.inOut' }));
    reveal(0.3);
  }

  /** Keeps the text current (status, time) while the strip stays open. */
  update(lang: Lang, now: number): void {
    if (this.flight) this.fill(this.flight, lang, now);
  }

  hide(row: HTMLElement | null): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.routeTl?.kill();
    Flip.killFlipsOf(this.el);
    const state = Flip.getState(this.el, { props: 'opacity' });
    this.setBox(this.rowBox(row));
    this.el.classList.remove('open');
    this.live.add(Flip.from(state, { duration: 0.45, ease: 'power3.inOut' }));
  }

  destroy(): void {
    this.routeTl?.kill();
    Flip.killFlipsOf(this.el);
  }
}
