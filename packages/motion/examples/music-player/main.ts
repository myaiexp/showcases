// Music player: a library, a mini-player that grows into the now-playing screen, and a queue you can reorder
import { scopeMotion } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createClock } from './clock.ts';
import { albumTracks, TRACK_IDS, trackById, type Track } from './data.ts';
import { createLibrary } from './library.ts';
import { moveTo, nextSession, playList, prevSession, previousOf, refill, removeAt, RESTART_AFTER, type Session } from './logic.ts';
import { createPlayer } from './player.ts';
import { createQueue } from './queue.ts';
import { createScrubber } from './scrubber.ts';
import './style.css';

/** Wide: library, now playing and queue side by side from this width on. */
const WIDE_FROM = 820;

const mount: Mount = (el, { preview }) => {
  const live = createLive();
  const scope = scopeMotion(el, () => undefined);
  const ac = new AbortController();
  const { signal } = ac;

  const root = document.createElement('div');
  root.className = 'mp';
  if (!preview) root.tabIndex = 0;
  root.setAttribute('role', 'application');
  root.setAttribute('aria-label', 'Music player');
  el.append(root);

  let session: Session = refill({ history: ['a3t1'], current: 'a3t2', queue: [] }, TRACK_IDS);
  let playing = true;
  let shownAlbum = '';

  // The clock's elapsed time is a motion value that a linear animation advances.
  const clock = createClock(live, () => go(1));
  live.onDispose(clock.destroy);
  const scrubber = createScrubber({ live, clock, scope, signal, preview });
  const library = createLibrary({ parent: root, live, scope, preview, onPlay: (album) => jump(playList(albumTracks(album).map((t) => t.id), TRACK_IDS)) });
  const player = createPlayer({
    root, live, scope, clock, scrubber, preview,
    actions: {
      toggle: () => setPlaying(!playing, true),
      go: (delta) => go(delta),
      commit: (delta) => step(delta, false),
      canGo: (delta) => delta > 0 || previousOf(session) !== undefined,
      openQueue: () => queue.openSheet(),
    },
  });
  const queue = createQueue({
    parent: root, live, scope, signal, preview,
    get: () => session,
    edit: (fn, silent) => (silent ? void (session = fn(session)) : load(fn(session), false)),
  });

  const track = (): Track => trackById(session.current);

  /** Shows the session: both players, the neighbour covers, the ring on the album. */
  const show = (pop: boolean): void => {
    const prev = previousOf(session);
    player.setTrack(track(), prev ? trackById(prev) : undefined, trackById(session.queue[0]!), pop);
    if (track().album !== shownAlbum) {
      shownAlbum = track().album;
      library.setCurrent(shownAlbum);
    }
  };

  /** Switches to `next` (a new current track restarts the clock) and re-renders what changed. */
  function load(next: Session, pop: boolean): void {
    const changed = next.current !== session.current;
    session = refill(next, TRACK_IDS);
    if (changed) {
      clock.load(track().seconds);
      scrubber.setDuration(track().seconds);
    }
    show(pop && changed);
    queue.render();
  }

  function jump(next: Session): void {
    const same = next.current === session.current;
    load(next, true);
    if (same) clock.seek(0);
    setPlaying(true, true);
  }

  function step(delta: -1 | 1, pop: boolean): void {
    load(delta > 0 ? nextSession(session, TRACK_IDS) : prevSession(session, TRACK_IDS), pop);
  }

  /** Next or previous: through the cover carousel when the panel is open. */
  function go(delta: -1 | 1): void {
    if (delta < 0 && (previousOf(session) === undefined || clock.elapsed.get() > RESTART_AFTER)) return clock.seek(0);
    if (player.isOpen()) player.page(delta);
    else step(delta, true);
  }

  function setPlaying(on: boolean, animated: boolean): void {
    playing = on;
    clock.setPlaying(on);
    player.setPlaying(on, animated);
  }

  // Wide or compact follows the piece's own width.
  let wide: boolean | undefined;
  const applyMode = (): void => {
    const next = root.clientWidth >= WIDE_FROM;
    if (next !== wide) {
      wide = next;
      root.dataset.mode = next ? 'wide' : 'compact';
      player.setWide(next);
      queue.setWide(next);
    }
    player.measure();
    queue.measure();
  };
  const ro = new ResizeObserver(applyMode);
  ro.observe(root);
  applyMode();

  clock.load(track().seconds, preview ? 52 : 38);
  scrubber.setDuration(track().seconds);
  show(false);
  setPlaying(true, false);
  library.intro();

  if (!preview) {
    // Keys live on the piece's own focusable root.
    root.addEventListener('keydown', (e) => {
      if ((e.target as Element).closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === ' ') setPlaying(!playing, true);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'j') clock.seek(clock.elapsed.get() - 10);
      else if (e.key === 'l') clock.seek(clock.elapsed.get() + 10);
      else if (e.key === 'q') (queue.isSheetOpen() ? queue.closeSheet : queue.openSheet)();
      else if (e.key === 'Escape') (queue.isSheetOpen() ? queue.closeSheet : player.close)();
      else return;
      e.preventDefault();
    }, { signal });
  } else {
    // A card has no pointer: one timer calls the same actions the gestures do.
    const script = [
      () => go(1),
      () => player.open(),
      () => go(1),
      () => scrubber.seekTo(0.72),
      () => queue.openSheet(),
      () => load(moveTo(session, 3, 0), false),
      () => load(removeAt(session, 1), false),
      () => queue.closeSheet(),
      () => go(1),
      () => setPlaying(false, true),
      () => setPlaying(true, true),
      () => player.close(),
    ];
    let at = 0;
    live.every(1.9, () => script[at++ % script.length]!());
  }

  let done = false;
  return () => {
    if (done) return;
    done = true;
    live.kill();
    scope.cancel();
    ro.disconnect();
    player.destroy();
    queue.destroy();
    scrubber.destroy();
    library.destroy();
    ac.abort();
    root.remove();
  };
};

export default mount;
