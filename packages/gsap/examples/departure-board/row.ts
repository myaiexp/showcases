// One board row: flap cells per column; remarks change by ScrambleText
import { gsap } from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import type { Live } from '../../shared/live.ts';
import { AIRPORTS, DEST_W, REM_W, clockText, eff, remark, statusOf, type Flight, type Lang, type Status } from './data.ts';
import { DIGITS, FlapCell } from './flap.ts';
import { GATE_W, NO_W, TIME_W, type Layout } from './layout.ts';

gsap.registerPlugin(ScrambleTextPlugin);

const col = (cls: string, count: number, set: string | undefined, live: Live, parent: HTMLElement): FlapCell[] => {
  const wrap = document.createElement('div');
  wrap.className = `col ${cls}`;
  const cells = Array.from({ length: count }, () => new FlapCell(live, set));
  for (const c of cells) wrap.append(c.el);
  parent.append(wrap);
  return cells;
};

export class Row {
  readonly el = document.createElement('div');
  flight: Flight | null = null;
  retiring = false;
  private status: Status | null = null;
  private time = '';
  private readonly time_: FlapCell[];
  private readonly dest: FlapCell[];
  private readonly no: FlapCell[] | null;
  private readonly gate: FlapCell[] | null;
  private readonly rem: FlapCell[];
  // ScrambleText writes into this detached node; its text is painted into the remark cells
  private readonly proxy = document.createElement('span');
  private scramble: gsap.core.Tween | null = null;
  private shown = '';

  private readonly live: Live;

  constructor(live: Live, layout: Layout) {
    this.live = live;
    this.el.className = 'row';
    this.el.setAttribute('role', 'button');
    const t = document.createElement('div');
    t.className = 'col time';
    this.time_ = Array.from({ length: TIME_W }, () => new FlapCell(live, DIGITS));
    const colon = document.createElement('span');
    colon.className = 'colon';
    colon.textContent = ':';
    this.time_.forEach((c, i) => {
      if (i === 2) t.append(colon);
      t.append(c.el);
    });
    this.el.append(t);
    this.dest = col('dest', DEST_W, undefined, live, this.el);
    this.no = layout.compact ? null : col('no', NO_W, undefined, live, this.el);
    this.gate = layout.compact ? null : col('gate', GATE_W, undefined, live, this.el);
    this.rem = col('rem', REM_W, undefined, live, this.el);
  }

  private fill(cells: FlapCell[], text: string, delay: number, stagger: number, max: number): void {
    cells.forEach((c, i) => c.flap(text[i] ?? ' ', delay + i * stagger, max));
  }

  /** Sets the remark by scrambling the old text into the new one. */
  private scrambleTo(text: string, delay: number): void {
    this.scramble?.kill();
    this.proxy.textContent = this.shown;
    const paint = (t: string): void => this.rem.forEach((c, i) => c.show(t[i] ?? ' '));
    this.shown = text;
    this.scramble = this.live.add(
      gsap.to(this.proxy, {
        delay,
        duration: 0.9,
        ease: 'none',
        scrambleText: { text, chars: 'upperCase', speed: 0.8, revealDelay: 0.25 },
        onUpdate: () => paint(this.proxy.textContent ?? ''),
        onComplete: () => paint(text),
      }),
    );
  }

  /** Puts a flight on the row. With `flap`, every cell that changes folds to its new character. */
  apply(f: Flight, lang: Lang, now: number, delay = 0, max = 6): void {
    this.flight = f;
    this.time = clockText(eff(f));
    const dest = (AIRPORTS[f.dest]?.[lang] ?? '').padEnd(DEST_W);
    this.fill(this.time_, this.time, delay, 0.03, max);
    this.fill(this.dest, dest, delay + 0.05, 0.035, max);
    if (this.no) this.fill(this.no, f.no, delay + 0.15, 0.04, max);
    if (this.gate) this.fill(this.gate, f.gate, delay + 0.25, 0.04, max);
    this.setStatus(statusOf(f, now), lang, delay + 0.3);
  }

  private setStatus(s: Status, lang: Lang, delay: number): void {
    if (this.status) this.el.classList.remove(`st-${this.status}`);
    this.status = s;
    this.el.classList.add(`st-${s}`);
    this.scrambleTo(remark(s, lang).padEnd(REM_W), delay);
  }

  /** Brings time and remark up to date with the clock. */
  refresh(lang: Lang, now: number): void {
    const f = this.flight;
    if (!f) return;
    const t = clockText(eff(f));
    if (t !== this.time) {
      this.time = t;
      this.fill(this.time_, t, 0.1, 0.05, 6);
    }
    const s = statusOf(f, now);
    if (s !== this.status) this.setStatus(s, lang, 0.15);
  }

  /** Re-flaps the language-dependent text: destination and remark. */
  relang(lang: Lang, now: number, delay: number): void {
    const f = this.flight;
    if (!f) return;
    this.fill(this.dest, (AIRPORTS[f.dest]?.[lang] ?? '').padEnd(DEST_W), delay, 0.04, 5);
    this.scrambleTo(remark(statusOf(f, now), lang).padEnd(REM_W), delay + 0.25);
  }

  /** Stops the remark scramble; the flap timelines belong to `live`. */
  stop(): void {
    this.scramble?.kill();
  }
}
