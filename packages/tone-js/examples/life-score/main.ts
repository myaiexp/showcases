// Life Score: Conway's Life as a sequencer; a silent replay in cards, playable live
import * as Tone from 'tone';
import type { Cleanup, Mount } from '@/types.ts';
import { seeded } from '@/random.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars } from '../../shared/ears.ts';
import { openLive, type Live } from '../../shared/live.ts';
import { renderPreview, type Show } from '../../shared/replay.ts';
import { bassMidiOfRow, CARD, midiOfRow, START_SEED } from './data.ts';
import { build, type Engine } from './engine.ts';
import { advance, createGame, touched } from './game.ts';
import { BASS_ROWS, COLS, createBoard, population, ROWS, soup, stamp, STAMPS, type StampName } from './life.ts';
import { attachPaint } from './paint.ts';
import { cardGame, perform } from './perform.ts';
import { drive, type Driver } from './play.ts';
import { createControls, KEYS, type Controls } from './ui.ts';
import { createView } from './view.ts';
import './style.css';

const HINT = 'Drag across the grid to paint life, then press Play.';

const mount: Mount = async (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'lf-root';
  root.tabIndex = preview ? -1 : 0;
  const stage = document.createElement('div');
  stage.className = 'lf-stage';
  root.append(stage);
  el.append(root);
  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit);
  const game = preview ? cardGame() : createGame(soup(START_SEED, 0.3), seeded((Math.random() * 2 ** 32) >>> 0));
  view.reset(game.board);

  const ctl = new AbortController();
  let engine: Engine | null = null;
  let ears: ReturnType<typeof liveEars> | null = null;
  let live: Live | null = null;
  let replay: Awaited<ReturnType<typeof renderPreview>> = null;
  let ui: Controls | null = null;
  let level = (): number => 0;
  let playing = false;
  let touchedByUser = false;
  let sparkNote = '';
  let barShown = 0;
  let raf = 0;
  let closed = false;
  let loops = 0;
  let last = performance.now();
  let gen = 0; // bumped on every Play and Stop: a cue scheduled in an earlier run is dropped when it fires
  let tempoRaf = 0;
  let wantBpm = 112;

  const frame = (nowMs: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (nowMs - last) / 1000);
    last = nowMs;
    if (replay) {
      replay.tick();
      if (replay.loops !== loops) {
        loops = replay.loops;
        view.reset(cardGame().board);
      }
    }
    view.draw(nowMs, dt, Math.min(1, level() * 4));
    if (ui) {
      const pop = population(game.board);
      const note = view.sinceSpark(nowMs) < 6000 ? sparkNote : '';
      ui.status(note || (!touchedByUser ? HINT : playing ? `bar ${barShown + 1} · ${pop} alive` : `${pop} alive`));
    }
  };
  raf = requestAnimationFrame(frame);

  // Idempotent: the host runs it on unmount, and a failed mount runs it itself.
  const cleanup: Cleanup = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(tempoRaf);
    ctl.abort();
    if (engine) {
      engine.stop();
      Tone.getTransport().cancel(0);
    }
    ears?.dispose();
    engine?.dispose();
    live?.dispose();
    fit.dispose();
    root.remove();
  };
  signal.addEventListener('abort', cleanup, { once: true });

  try {
    if (preview) {
      const r = await renderPreview({
        seconds: CARD.seconds,
        signal,
        build,
        perform: (e, show) => perform(e, show, { step: (f) => view.step(f, performance.now()) }),
      });
      if (!r || closed) return cleanup;
      replay = r;
      level = () => r.ears.level();
      return cleanup;
    }
    live = await openLive(signal);
    if (!live || closed) return cleanup;
    const lv = live;
    const eng = await build();
    if (closed) {
      // Cleanup already ran without this engine: free it here.
      eng.dispose();
      return cleanup;
    }
    engine = eng;
    ears = liveEars(eng.out);
    level = () => ears!.level();
    eng.tempo(112, { ramp: 0.001 });
    wireLive(eng, lv);
  } catch (e) {
    cleanup();
    if (!signal.aborted) throw e;
  }
  return cleanup;

  function wireLive(eng: Engine, lv: Live): void {
    const show: Show = (time, fn) => {
      const run = gen;
      lv.show(time, () => run === gen && fn());
    };
    const driver: Driver = drive(eng, game, show, {
      step(f) {
        // A step still due after Stop would relight the playhead.
        if (!playing) return;
        barShown = f.bar;
        if (f.spark) sparkNote = `a spark: a new ${f.spark.name === 'rpentomino' ? 'R-pentomino' : f.spark.name} joins the board`;
        view.step(f, performance.now());
      },
    });
    const interact = () => {
      touchedByUser = true;
      if (!lv.unlocked) void lv.unlock();
    };
    const audition = (row: number) => {
      if (!lv.unlocked || playing) return;
      const now = Tone.immediate();
      eng.note(midiOfRow(row), now, 0.7);
      // One bass note at a time: after the last one, whoever scheduled it.
      if (row >= ROWS - BASS_ROWS) eng.bass(bassMidiOfRow(row), Math.max(now, eng.bassFree()), 0.8);
    };
    const loadHand = (born: Uint8Array) => {
      touched(game);
      view.load(game.board, born);
    };
    const place = (name: StampName) => {
      const shape = STAMPS[name];
      const born = createBoard();
      const r0 = Math.floor(Math.random() * (ROWS - shape.length + 1));
      const c0 = Math.floor(Math.random() * (COLS - Math.max(...shape.map((s) => s.length)) + 1));
      for (const i of stamp(game.board, shape, r0, c0)) born[i] = 1;
      loadHand(born);
    };
    const act = {
      toggle() {
        interact();
        if (playing) {
          playing = false;
          gen++;
          eng.stop();
          view.stopped();
          ui!.setPlaying(false);
          return;
        }
        playing = true;
        ui!.setPlaying(true);
        void lv.unlock().then(() => {
          if (!playing || closed) return;
          gen++;
          driver.reset();
          eng.start();
        });
      },
      step() {
        interact();
        const name = advance(game);
        if (name) sparkNote = `a spark: a new ${name === 'rpentomino' ? 'R-pentomino' : name} joins the board`;
        view.load(game.board, game.born);
        if (name) view.setSpark(performance.now());
      },
      stamp(name: StampName) {
        interact();
        place(name);
      },
      random() {
        interact();
        game.board = soup((Math.random() * 2 ** 32) >>> 0, 0.3);
        game.born = game.board.slice();
        loadHand(game.born);
      },
      clear() {
        interact();
        game.board = createBoard();
        game.born = createBoard();
        loadHand(game.born);
      },
      wrap() {
        game.wrap = !game.wrap;
        view.setWrap(game.wrap);
        ui!.setWrap(game.wrap);
        touched(game);
      },
      tempo(bpm: number) {
        // One ramp per animation frame, however many input events a drag fires.
        wantBpm = bpm;
        tempoRaf ||= requestAnimationFrame(() => {
          tempoRaf = 0;
          eng.tempo(wantBpm);
        });
      },
    };
    ui = createControls(root, ctl.signal, act);
    attachPaint(stage, ctl.signal, {
      cellAt: view.cellAt,
      cellSize: () => view.geometry.cell,
      down: () => root.focus({ preventScroll: true }),
      interact,
      isOn: (i) => game.board[i] === 1,
      set(i, v) {
        game.board[i] = v;
        game.born[i] = 0;
        touched(game);
        view.edit(i, v, performance.now());
        if (v === 1) audition(Math.floor(i / COLS));
      },
    });
    root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return;
        if (e.key === ' ' && e.target instanceof HTMLButtonElement) return;
        const key = KEYS[e.key.toLowerCase()];
        if (!key) return;
        e.preventDefault();
        act[key]();
      },
      { signal: ctl.signal },
    );
  }
};

export default mount;
