// The board: a pool of rows, re-sorted with Flip as flights depart and slip
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Live } from '../../shared/live.ts';
import { eff, expired, type Lang } from './data.ts';
import type { Layout } from './layout.ts';
import { Row } from './row.ts';
import type { Sim } from './sim.ts';

gsap.registerPlugin(Flip);

export class Board {
  readonly rows: Row[];

  readonly el: HTMLElement;
  private readonly live: Live;
  private readonly sim: Sim;
  private lang: Lang;

  constructor(el: HTMLElement, layout: Layout, live: Live, sim: Sim, lang: Lang) {
    this.el = el;
    this.live = live;
    this.sim = sim;
    this.lang = lang;
    this.rows = Array.from({ length: layout.rows }, () => new Row(live, layout));
    for (const r of this.rows) el.append(r.el);
  }

  /** Puts the sim's flights on the rows. Each row flaps in a little after the one above. */
  fill(): void {
    const flights = [...this.sim.flights].sort((a, b) => eff(a) - eff(b) || a.id - b.id);
    this.rows.forEach((r, i) => r.apply(flights[i]!, this.lang, this.sim.now, 0.15 + i * 0.12, 5));
  }

  /** The row showing a flight. */
  rowOf(id: number): Row | undefined {
    return this.rows.find((r) => r.flight?.id === id && !r.retiring);
  }

  /** Rows in the order they sit on the board. */
  get ordered(): Row[] {
    return [...this.el.children].map((e) => this.rows.find((r) => r.el === e)!);
  }

  /** Brings every row up to date with the sim's clock: retire departed flights, refresh the rest, re-sort. */
  sync(onRetired?: (gone: number[]) => void): void {
    const now = this.sim.now;
    const out = this.rows.filter((r) => !r.retiring && r.flight && expired(r.flight, now));
    if (out.length) this.retire(out, onRetired);
    for (const r of this.rows) if (!r.retiring) r.refresh(this.lang, now);
    this.arrange();
  }

  /** Moves the DOM order to the order of departure times, as a Flip. */
  private arrange(): void {
    const sorted = this.sortedRows();
    if (this.ordered.every((r, i) => r === sorted[i])) return;
    const state = Flip.getState(this.rows.map((r) => r.el));
    for (const r of sorted) this.el.append(r.el);
    this.live.add(Flip.from(state, { duration: 0.7, ease: 'power2.inOut', stagger: 0.035 }));
  }

  private sortedRows(): Row[] {
    const key = (r: Row): number => (r.flight ? eff(r.flight) : 0);
    return [...this.rows].sort((a, b) => key(a) - key(b) || (a.flight?.id ?? 0) - (b.flight?.id ?? 0));
  }

  private retire(out: Row[], onRetired?: (gone: number[]) => void): void {
    for (const r of out) r.retiring = true;
    const gone = out.map((r) => r.flight!.id);
    onRetired?.(gone);
    // The departed rows fade, then are reused for the arriving flights at the bottom
    const tl = this.live.add(gsap.timeline({ onComplete: () => this.recycle(out) }));
    tl.to(out.map((r) => r.el), { opacity: 0, duration: 0.35, ease: 'power1.in', stagger: 0.06 });
  }

  private recycle(out: Row[]): void {
    const now = this.sim.now;
    const next = out.map((r) => this.sim.replace(r.flight!));
    // The new flights leave later than the rest, so the sorted order puts their rows last
    const state = Flip.getState(this.rows.filter((r) => !out.includes(r)).map((r) => r.el));
    out.forEach((r, i) => {
      r.flight = next[i] ?? null;
      r.retiring = false;
    });
    for (const r of this.sortedRows()) this.el.append(r.el);
    gsap.set(out.map((r) => r.el), { opacity: 1 });
    out.forEach((r, i) => r.apply(r.flight!, this.lang, now, 0.25 + i * 0.1, 6));
    this.live.add(Flip.from(state, { duration: 0.7, ease: 'power2.inOut', stagger: 0.035 }));
  }

  /** Switches language: every row re-flaps its destination and remark, top to bottom. */
  setLang(lang: Lang): void {
    this.lang = lang;
    this.ordered.forEach((r, i) => !r.retiring && r.relang(lang, this.sim.now, i * 0.09));
  }

  destroy(): void {
    for (const r of this.rows) r.stop();
  }
}
