// Story editor: slide order and segment times, playhead x and time, drag slots
import { describe, expect, it } from 'vitest';
import {
  freeId,
  HOLD_SECONDS,
  insertIndex,
  moveItem,
  POOL,
  settleLabel,
  shifted,
  slideAt,
  slideSeconds,
  slideStarts,
  slotFromDrag,
  timeToX,
  totalSeconds,
  TRANSITION_SECONDS,
  xToTime,
  fmtTime,
  type Timed,
} from '../packages/motion/examples/story-editor/logic.ts';

const story: Timed[] = [
  { kind: 'title', transition: 'fade' },
  { kind: 'photo', transition: 'slide' },
  { kind: 'quote', transition: 'zoom' },
];

describe('slide times', () => {
  it('a slide lasts its arrival plus its rest', () => {
    expect(slideSeconds(story[1]!)).toBeCloseTo(TRANSITION_SECONDS.slide + HOLD_SECONDS.photo);
  });
  it('starts are a running sum, and the total is the end of the last', () => {
    const at = slideStarts(story);
    expect(at[0]).toBe(0);
    expect(at[1]).toBeCloseTo(slideSeconds(story[0]!));
    expect(at[2]).toBeCloseTo(slideSeconds(story[0]!) + slideSeconds(story[1]!));
    expect(totalSeconds(story)).toBeCloseTo(at[2]! + slideSeconds(story[2]!));
  });
  it('reordering changes starts but not the total', () => {
    const swapped = moveItem(story, 0, 2);
    expect(swapped.map((s) => s.kind)).toEqual(['photo', 'quote', 'title']);
    expect(slideStarts(swapped)[1]).toBeCloseTo(slideSeconds(story[1]!));
    expect(totalSeconds(swapped)).toBeCloseTo(totalSeconds(story));
  });
  it('another transition shifts the slides after it by the difference', () => {
    const before = new Map(story.map((_, i) => [`s${i}`, slideStarts(story)[i]!]));
    const edited = story.map((s, i) => (i === 0 ? { ...s, transition: 'slide' as const } : s));
    const after = new Map(edited.map((_, i) => [`s${i}`, slideStarts(edited)[i]!]));
    const moved = shifted(before, after);
    expect(moved.map(([id]) => id)).toEqual(['s1', 's2']);
    expect(moved[0]![1]).toBeCloseTo(before.get('s1')! + TRANSITION_SECONDS.slide - TRANSITION_SECONDS.fade);
  });
  it('shifted ignores a slide with no earlier time (a new one) and one that stayed', () => {
    expect(shifted(new Map([['a', 1]]), new Map([['a', 1], ['b', 4]]))).toEqual([]);
  });
});

describe('the slide under the playhead', () => {
  const at = slideStarts(story);
  it('is the last one that has started', () => {
    expect(slideAt(at, 0)).toBe(0);
    expect(slideAt(at, at[1]! - 0.01)).toBe(0);
    expect(slideAt(at, at[1]!)).toBe(1);
    expect(slideAt(at, 999)).toBe(2);
  });
  it('settleLabel stops a chip on the settled slide', () => {
    expect(settleLabel('s2', 'zoom')).toBe(`s2+${TRANSITION_SECONDS.zoom}`);
  });
});

describe('moveItem', () => {
  it('moves forwards and backwards without touching the input', () => {
    const list = ['a', 'b', 'c', 'd'];
    expect(moveItem(list, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(list, 3, 1)).toEqual(['a', 'd', 'b', 'c']);
    expect(list).toEqual(['a', 'b', 'c', 'd']);
  });
  it('ignores an index that is out of range', () => {
    expect(moveItem(['a', 'b'], 5, 0)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 0, 9)).toEqual(['b', 'a']);
  });
});

describe('slotFromDrag', () => {
  it('rounds the drag to a whole number of slots', () => {
    expect(slotFromDrag(2, 0, 70, 6)).toBe(2);
    expect(slotFromDrag(2, 36, 70, 6)).toBe(3);
    expect(slotFromDrag(2, 34, 70, 6)).toBe(2);
    expect(slotFromDrag(2, -150, 70, 6)).toBe(0);
  });
  it('stays inside the list', () => {
    expect(slotFromDrag(4, 900, 70, 6)).toBe(5);
    expect(slotFromDrag(1, -900, 70, 6)).toBe(0);
  });
  it('holds still for a pitch it cannot divide by', () => {
    expect(slotFromDrag(3, 50, 0, 6)).toBe(3);
  });
});

describe('playhead x and time', () => {
  it('are inverses across the track', () => {
    for (const t of [0, 1.7, 6, 14.4]) expect(xToTime(timeToX(t, 14.4, 500), 14.4, 500)).toBeCloseTo(t);
  });
  it('clamp at the ends', () => {
    expect(timeToX(-3, 10, 200)).toBe(0);
    expect(timeToX(99, 10, 200)).toBe(200);
    expect(xToTime(-20, 10, 200)).toBe(0);
    expect(xToTime(260, 10, 200)).toBe(10);
  });
  it('an empty story or track maps to the start', () => {
    expect(timeToX(3, 0, 200)).toBe(0);
    expect(xToTime(50, 10, 0)).toBe(0);
  });
});

describe('the slide pool', () => {
  it('hands out the first free id', () => {
    expect(freeId([])).toBe(POOL[0]);
    expect(freeId(['s1', 's3'])).toBe('s2');
    expect(freeId(POOL)).toBeUndefined();
  });
  it('inserts after the selected slide, or at the end', () => {
    expect(insertIndex(['a', 'b', 'c'], 'a')).toBe(1);
    expect(insertIndex(['a', 'b', 'c'], 'c')).toBe(3);
    expect(insertIndex(['a', 'b', 'c'], undefined)).toBe(3);
    expect(insertIndex(['a', 'b', 'c'], 'gone')).toBe(3);
  });
});

describe('fmtTime', () => {
  it('reads minutes, seconds and tenths', () => {
    expect(fmtTime(0)).toBe('0:00.0');
    expect(fmtTime(7.46)).toBe('0:07.4');
    expect(fmtTime(75.9)).toBe('1:15.9');
    expect(fmtTime(-2)).toBe('0:00.0');
  });
});
