// A split-flap cell: a timeline folds it through the characters in between
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { CustomBounce } from 'gsap/CustomBounce';
import type { Live } from '../../shared/live.ts';

gsap.registerPlugin(CustomEase, CustomBounce);

export const ALPHA = ' ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ0123456789-';
export const DIGITS = '0123456789';

// The last fold lands on a bounce. The id is prefixed with the slug (ids are page-wide).
let landing: gsap.EaseFunction | undefined;
const landEase = (): gsap.EaseFunction => (landing ??= CustomBounce.create('departure-board-flap', { strength: 0.2 }));

const PERSPECTIVE = 320;

/** The characters a flap shows on its way from one to another: at most `max` of them, the last one the target. */
export function flapChain(from: string, to: string, set: string, max: number): string[] {
  const a = set.indexOf(from);
  const b = set.indexOf(to);
  if (a < 0 || b < 0 || from === to) return [to];
  const dist = (b - a + set.length) % set.length;
  const n = Math.min(dist, max);
  const out: string[] = [];
  for (let s = 1; s <= n; s++) out.push(set.charAt(gsap.utils.wrap(0, set.length, a + Math.round((dist * s) / n))));
  return out;
}

const half = (cls: string): HTMLDivElement => {
  const d = document.createElement('div');
  d.className = `h ${cls}`;
  d.dataset.c = ' ';
  return d;
};

export class FlapCell {
  readonly el = document.createElement('div');
  private readonly top = half('top');
  private readonly bot = half('bot');
  private readonly fTop = half('top fl');
  private readonly fBot = half('bot fl');
  private tl: gsap.core.Timeline | null = null;
  /** The character the cell shows or is flapping to. */
  target = ' ';

  private readonly live: Live;
  private readonly set: string;

  constructor(live: Live, set: string = ALPHA) {
    this.live = live;
    this.set = set;
    this.el.className = 'cell';
    this.el.append(this.top, this.bot, this.fTop, this.fBot);
  }

  /** Shows a character at once, dropping any flap in progress. */
  show(ch: string): void {
    if (this.tl) {
      this.tl.kill();
      this.tl = null;
      gsap.set([this.fTop, this.fBot], { rotationX: 0 });
    } else if (ch === this.target) return;
    this.target = ch;
    for (const p of [this.top, this.bot, this.fTop, this.fBot]) p.dataset.c = ch;
  }

  /** Flaps to `ch` after `delay` seconds, stepping through at most `max` characters on the way. */
  flap(ch: string, delay = 0, max = 6): void {
    if (ch === this.target) return;
    if (this.tl) this.show(this.target);
    const from = this.target;
    this.target = ch;
    const chain = flapChain(from, ch, this.set, max);
    const last = chain.length - 1;
    const { top, bot, fTop, fBot } = this;

    // Step i folds from the previous character to chain[i]
    const begin = (i: number): void => {
      const cur = i === 0 ? from : (chain[i - 1] as string);
      const next = chain[i] as string;
      fTop.dataset.c = cur;
      bot.dataset.c = cur;
      top.dataset.c = next;
      fBot.dataset.c = next;
      gsap.set(fTop, { rotationX: 0, transformPerspective: PERSPECTIVE });
      gsap.set(fBot, { rotationX: 90, transformPerspective: PERSPECTIVE });
    };
    const fold = (tl: gsap.core.Timeline, bottom: gsap.TweenVars, down = 0.045): gsap.core.Timeline =>
      tl.to(fTop, { rotationX: -90, duration: down, ease: 'power1.in' }, 0).to(fBot, { rotationX: 0, ...bottom }, down);

    // Created in a pointer handler or a tween callback, never inside the context: tracked by `live`
    const tl = gsap.timeline({
      delay,
      onStart: () => begin(0),
      onComplete: () => {
        this.tl = null;
        for (const p of [top, bot, fTop, fBot]) p.dataset.c = ch;
        gsap.set(fTop, { rotationX: 0 });
      },
    });
    if (last > 0) {
      // Intermediate characters: one fold repeated, the next character set on each repeat
      let k = 0;
      const mid = gsap.timeline({ repeat: last - 1, onRepeat: () => begin(++k) });
      tl.add(fold(mid, { duration: 0.045, ease: 'none' }));
      tl.call(() => begin(last));
    }
    const fin = gsap.timeline();
    fold(fin, { duration: 0.42, ease: landEase() }, 0.055);
    // The static bottom shows the new character just before the flap lands and rebounds on it
    fin.call(() => void (bot.dataset.c = ch), [], 0.17);
    tl.add(fin);
    this.tl = this.live.add(tl);
  }
}
