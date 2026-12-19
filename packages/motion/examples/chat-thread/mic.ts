// Hold the mic to record: press starts it and the drag's x decides the outcome on release (never press's success)
import { drag, mapValue, motionValue, press, stagger, styleEffect } from 'motion';
import type { Ctx } from './ctx.ts';
import { BARS, CANCEL_AT, fmtDuration, micOutcome, waveHeights } from './logic.ts';

export interface MicParts {
  field: HTMLElement;
  mic: HTMLElement;
  /** The mic's inner disc: it grows while recording (the button itself is moved by the drag). */
  micIn: HTMLElement;
  /** A line of feedback under the bar. */
  flash(text: string): void;
}

const still = (): { stop(): void; finished: Promise<void> } => ({ stop: () => undefined, finished: Promise.resolve() });

/** Adds the recording strip to the field and wires the mic. A card never calls this. */
export function buildMic(ctx: Ctx, p: MicParts, onVoice: (seconds: number) => void): void {
  const { live } = ctx;
  const strip = document.createElement('div');
  strip.className = 'ct-rec';
  strip.setAttribute('aria-hidden', 'true');
  strip.innerHTML = `<i class="ct-dot"></i><time>0:00</time><div class="ct-live">${waveHeights(5, BARS)
    .map((h) => `<b style="height:${Math.round(h * 100)}%"></b>`)
    .join('')}</div><span class="ct-slide">‹ slide to cancel</span>`;
  p.field.append(strip);
  const dot = strip.querySelector<HTMLElement>('.ct-dot')!;
  const time = strip.querySelector<HTMLElement>('time')!;
  const bars = [...strip.querySelectorAll<HTMLElement>('.ct-live b')];
  const label = strip.querySelector<HTMLElement>('.ct-slide')!;

  // The mic's x is a motion value bound to the button before drag(), so the drag writes it and the rest reads it.
  const mx = motionValue(0);
  const labelFade = mapValue(mx, [CANCEL_AT, -30, 0], [0.15, 0.75, 1]);
  const labelShift = mapValue(mx, [CANCEL_AT, 0], [CANCEL_AT * 0.4, 0]);
  const discTint = mapValue(mx, [0, CANCEL_AT * 0.6, CANCEL_AT], ['#ff7a59', '#ff7a59', '#ff2d55']);
  live.onDispose(styleEffect(p.mic, { x: mx }));
  live.onDispose(styleEffect(label, { opacity: labelFade, x: labelShift }));
  live.onDispose(styleEffect(p.micIn, { backgroundColor: discTint }));
  live.onDispose(() => [mx, labelFade, labelShift, discTint].forEach((v) => v.destroy()));

  let recording = false;
  let t0 = 0;
  let stopTick: VoidFunction | undefined;
  const elapsed = (): number => (performance.now() - t0) / 1000;
  const hide = (): void => {
    delete p.field.dataset.rec;
    strip.removeAttribute('data-cancel');
  };

  let cancelHide: VoidFunction | undefined;

  const begin = (): void => {
    if (recording) return;
    recording = true;
    // A new recording right after a cancel: the old strip's pending hide and its cancel mark both go.
    cancelHide?.();
    cancelHide = undefined;
    strip.removeAttribute('data-cancel');
    t0 = performance.now();
    time.textContent = '0:00';
    p.field.dataset.rec = '';
    live.slot('rec:strip').animate(strip, { opacity: [0, 1], x: [18, 0] }, { duration: 0.2 });
    live.slot('rec:mic').animate(p.micIn, { scale: [1, 1.45] }, { type: 'spring', bounce: 0.45, visualDuration: 0.35 });
    live.slot('rec:bars').animate(bars, { scaleY: [0.25, 1] }, { duration: 0.5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', delay: stagger(0.045, { from: 'center' }) });
    live.slot('rec:dot').animate(dot, { opacity: [1, 0.2] }, { duration: 0.6, repeat: Infinity, repeatType: 'mirror' });
    stopTick = live.every(0.2, () => (time.textContent = fmtDuration(elapsed())));
  };

  // Called from the press end: `x` is the drag's offset at release; a pointercancel always cancels.
  const end = (x: number, cancelled: boolean): void => {
    if (!recording) return;
    recording = false;
    stopTick?.();
    const seconds = elapsed();
    live.slot('rec:mic').animate(p.micIn, { scale: [1.45, 1] }, { type: 'spring', bounce: 0.4, visualDuration: 0.3 });
    live.slot('rec:bars').track(still());
    live.slot('rec:dot').track(still());
    const outcome = cancelled ? 'cancel' : micOutcome(x, seconds);
    if (outcome === 'cancel') {
      strip.dataset.cancel = '';
      live.slot('rec:strip').animate(strip, { x: [0, -12, 10, -8, 5, 0] }, { duration: 0.4 });
      cancelHide = live.after(0.42, hide);
      return;
    }
    hide();
    if (outcome === 'short') p.flash('Hold the mic to record, release to send');
    else onVoice(seconds);
  };

  ctx.scope.run(() => {
    // drag() must be created before press(): press's end callback reads the still-displaced x because
    // drag's capture-phase pointerup runs first and would otherwise snap it home before press reads it.
    drag(p.mic, { axis: 'x', x: mx, constraints: { left: -180, right: 0 }, elastic: { left: 0.12, right: 0, top: 0, bottom: 0 }, momentum: false, snapToOrigin: true });
    // drag() lets the page pan vertically; a pan would cancel the recording, so the mic claims every touch.
    p.mic.style.touchAction = 'none';
    press(p.mic, () => {
      begin();
      return { onComplete: (e) => end(mx.get(), e.type === 'pointercancel') };
    });
  });
  p.mic.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: ctx.signal });
}
