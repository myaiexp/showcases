// The music player's pure logic: queue session, drag and release decisions, time maths, cover art
import { describe, expect, it } from 'vitest';
import { seeded } from '../src/random.ts';
import { coverGradient, coverSvg } from '../packages/motion/examples/music-player/covers.ts';
import { ALBUMS, TRACK_IDS, TRACKS, albumOf, albumTracks } from '../packages/motion/examples/music-player/data.ts';
import {
  QUEUE_MIN,
  advance,
  collapseFromRelease,
  fmtTime,
  headX,
  moveTo,
  nextSession,
  pageFromRelease,
  playList,
  prevSession,
  previousOf,
  refill,
  removeAt,
  shuffled,
  slotFromDrag,
  swipeRemoves,
  timeAt,
  type Session,
} from '../packages/motion/examples/music-player/logic.ts';

const start = (): Session => refill({ history: [], current: TRACK_IDS[0]!, queue: [] }, TRACK_IDS);
const unique = (s: Session): boolean => new Set([s.current, ...s.queue]).size === s.queue.length + 1;

describe('data', () => {
  it('has unique track ids and every track belongs to an album', () => {
    expect(new Set(TRACK_IDS).size).toBe(TRACKS.length);
    for (const t of TRACKS) expect(albumOf(t.id).id).toBe(t.album);
    for (const a of ALBUMS) expect(albumTracks(a.id).length).toBeGreaterThan(2);
  });
});

describe('fmtTime', () => {
  it('shows minutes and padded seconds, rounded down', () => {
    expect(fmtTime(0)).toBe('0:00');
    expect(fmtTime(9.9)).toBe('0:09');
    expect(fmtTime(65)).toBe('1:05');
    expect(fmtTime(213)).toBe('3:33');
    expect(fmtTime(-4)).toBe('0:00');
  });
});

describe('session', () => {
  it('fills the queue in library order, wrapping, without repeats', () => {
    const s = start();
    expect(s.queue).toHaveLength(QUEUE_MIN);
    expect(s.queue[0]).toBe(TRACK_IDS[1]);
    const late = refill({ history: [], current: TRACK_IDS.at(-2)!, queue: [] }, TRACK_IDS);
    expect(late.queue.slice(0, 2)).toEqual([TRACK_IDS.at(-1), TRACK_IDS[0]]);
    expect(unique(late)).toBe(true);
  });

  it('plays a list with the rest queued, then tops up', () => {
    const ids = albumTracks('a2').map((t) => t.id);
    const s = playList(ids, TRACK_IDS);
    expect(s.current).toBe(ids[0]);
    expect(s.queue.slice(0, ids.length - 1)).toEqual(ids.slice(1));
    expect(s.queue.length).toBeGreaterThanOrEqual(QUEUE_MIN);
    expect(s.history).toEqual([]);
  });

  it('next moves the queue head to current and keeps the queue topped up', () => {
    let s = start();
    const head = s.queue[0];
    s = nextSession(s, TRACK_IDS);
    expect(s.current).toBe(head);
    expect(s.history).toEqual([TRACK_IDS[0]]);
    expect(s.queue).toHaveLength(QUEUE_MIN);
    expect(unique(s)).toBe(true);
  });

  it('never runs dry, however long it plays, and keeps its history bounded', () => {
    let s = start();
    for (let i = 0; i < 200; i++) {
      s = nextSession(s, TRACK_IDS);
      expect(s.queue.length).toBeGreaterThanOrEqual(QUEUE_MIN);
      expect(unique(s)).toBe(true);
    }
    expect(s.history.length).toBeLessThanOrEqual(12);
  });

  it('previous returns the last track and puts the current one back in front', () => {
    const s0 = start();
    const s1 = nextSession(s0, TRACK_IDS);
    const back = prevSession(s1, TRACK_IDS);
    expect(back.current).toBe(s0.current);
    expect(back.queue[0]).toBe(s1.current);
    expect(prevSession(s0, TRACK_IDS)).toBe(s0);
    expect(previousOf(s0)).toBeUndefined();
    expect(previousOf(s1)).toBe(s0.current);
    expect(unique(back)).toBe(true);
  });

  it('removes and moves queue entries', () => {
    const s = start();
    const [a, b, c] = s.queue;
    expect(removeAt(s, 1).queue.slice(0, 2)).toEqual([a, c]);
    expect(removeAt(s, 99)).toBe(s);
    expect(moveTo(s, 0, 2).queue.slice(0, 3)).toEqual([b, c, a]);
    expect(moveTo(s, 2, 0).queue.slice(0, 3)).toEqual([c, a, b]);
    expect(moveTo(s, 1, 1)).toBe(s);
    expect(moveTo(s, 0, 999).queue.at(-1)).toBe(a);
  });

  it('shuffles with the random source it is given, keeping every entry', () => {
    const s = start();
    const r = seeded(5);
    const out = shuffled(s, r);
    expect([...out.queue].sort()).toEqual([...s.queue].sort());
    expect(shuffled(s, () => 0).queue).not.toEqual(s.queue);
  });
});

describe('drag and release decisions', () => {
  it('finds the slot a dragged row is over, inside the list', () => {
    expect(slotFromDrag(2, 0, 62, 7)).toBe(2);
    expect(slotFromDrag(2, 40, 62, 7)).toBe(3);
    expect(slotFromDrag(2, 28, 62, 7)).toBe(2);
    expect(slotFromDrag(2, -70, 62, 7)).toBe(1);
    expect(slotFromDrag(2, 9999, 62, 7)).toBe(6);
    expect(slotFromDrag(2, -9999, 62, 7)).toBe(0);
    expect(slotFromDrag(0, 100, 62, 1)).toBe(0);
  });

  it('pages on distance or on projected velocity', () => {
    expect(pageFromRelease(-30, 0, 320)).toBe(0);
    expect(pageFromRelease(-100, 0, 320)).toBe(1);
    expect(pageFromRelease(90, 0, 320)).toBe(-1);
    expect(pageFromRelease(-20, -900, 320)).toBe(1);
    expect(pageFromRelease(20, 900, 320)).toBe(-1);
    expect(pageFromRelease(-120, 900, 320)).toBe(0);
  });

  it('collapses the panel on a long or fast pull down', () => {
    expect(collapseFromRelease(40, 0, 400)).toBe(false);
    expect(collapseFromRelease(130, 0, 400)).toBe(true);
    expect(collapseFromRelease(30, 900, 400)).toBe(true);
    expect(collapseFromRelease(-200, -500, 400)).toBe(false);
  });

  it('removes a row on a long or fast swipe left only', () => {
    expect(swipeRemoves(-40, 0, 300)).toBe(false);
    expect(swipeRemoves(-130, 0, 300)).toBe(true);
    expect(swipeRemoves(-30, -900, 300)).toBe(true);
    expect(swipeRemoves(200, 900, 300)).toBe(false);
  });
});

describe('the clock', () => {
  it('maps elapsed time to the head and back', () => {
    expect(headX(0, 200, 300)).toBe(0);
    expect(headX(100, 200, 300)).toBe(150);
    expect(headX(250, 200, 300)).toBe(300);
    expect(headX(5, 0, 300)).toBe(0);
    expect(timeAt(150, 300, 200)).toBe(100);
    expect(timeAt(-20, 300, 200)).toBe(0);
    expect(timeAt(900, 300, 200)).toBe(200);
    expect(timeAt(10, 0, 200)).toBe(0);
  });

  it('advances and ends', () => {
    expect(advance(10, 0.5, 100)).toEqual({ elapsed: 10.5, ended: false });
    expect(advance(99.8, 0.5, 100)).toEqual({ elapsed: 100, ended: true });
  });
});

describe('cover art', () => {
  it('is deterministic per seed and differs between seeds', () => {
    expect(coverSvg(12)).toBe(coverSvg(12));
    expect(coverSvg(12)).not.toBe(coverSvg(25));
    expect(coverGradient(12)).not.toBe(coverGradient(25));
    expect(seeded(3)()).toBe(seeded(3)());
  });

  it('draws one motif for each album, with no ids that copies could clash on', () => {
    const motifs = new Set(ALBUMS.slice(0, 6).map((a) => a.seed % 6));
    expect(motifs.size).toBe(6);
    for (const a of ALBUMS) {
      const svg = coverSvg(a.seed);
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg).not.toMatch(/\bid=/);
      expect(svg).not.toMatch(/NaN|undefined/);
    }
  });
});
