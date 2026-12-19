// Music Box: a wind-up cylinder music box; the card replays a run silently, the full view is playable
import type { Cleanup, Mount, MountContext } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { renderPreview } from '../../shared/replay.ts';
import { TUNE } from './data.ts';
import { build } from './engine.ts';
import { beatsAt } from './motor.ts';
import { cardCrank, cardTrack, CARD_SECONDS, perform } from './perform.ts';
import { Pins } from './pins.ts';
import { startLive } from './session.ts';
import { createView } from './view.ts';
import './style.css';

const run = async (el: HTMLElement, { preview, signal }: MountContext, fail: { cleanup?: Cleanup }): Promise<Cleanup> => {
  const root = document.createElement('div');
  root.className = 'mb-root';
  if (!preview) root.tabIndex = 0;
  const stage = document.createElement('div');
  stage.className = 'mb-stage';
  root.append(stage);
  el.append(root);

  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit);
  const pins = new Pins();
  pins.load(TUNE);

  const listeners = new AbortController();
  const undo: (() => void)[] = [];
  let done = false;
  let raf = 0;
  let last = 0;
  let frame: (clock: number, dt: number) => void = (clock) =>
    view.draw({ clock, stepPos: 0, turns: 0, energy: 0, unroll: 0, page: 0, pins, hint: !preview }, null);

  const cleanup = (): void => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    listeners.abort();
    while (undo.length) undo.pop()!();
    fit.dispose();
    root.remove();
  };
  fail.cleanup = cleanup;
  signal.addEventListener('abort', cleanup, { once: true });
  const loop = (ms: number): void => {
    raf = requestAnimationFrame(loop);
    const clock = ms / 1000;
    frame(clock, Math.min(0.1, last ? clock - last : 0.016));
    last = clock;
  };
  raf = requestAnimationFrame(loop);

  if (preview) {
    const track = cardTrack();
    const replay = await renderPreview({
      seconds: CARD_SECONDS,
      signal,
      build,
      perform: (engine, show) => perform(engine, show, track, view),
    });
    if (!replay || done) return cleanup;
    frame = (clock) => {
      const t = replay.tick();
      const energy = track.energy[Math.min(track.energy.length - 1, Math.floor(t * track.hz))]!;
      view.draw({ clock, stepPos: beatsAt(track, t) * 4, turns: cardCrank(t), energy, unroll: 0, page: 0, pins, hint: false }, replay.ears);
    };
    return cleanup;
  }

  await startLive({
    root,
    fit,
    view,
    pins,
    signal,
    listen: listeners.signal,
    defer: (fn) => (done ? fn() : void undo.push(fn)),
    setFrame: (fn) => void (frame = fn),
  });
  return cleanup;
};

/** Runs the mount; a rejection after setup still tears the piece down before it propagates. */
const mount: Mount = async (el, ctx) => {
  const fail: { cleanup?: Cleanup } = {};
  try {
    return await run(el, ctx, fail);
  } catch (e) {
    fail.cleanup?.();
    throw e;
  }
};

export default mount;
