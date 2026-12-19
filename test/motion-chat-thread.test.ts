// @vitest-environment happy-dom
// The chat thread's pure logic: cap, swipe and mic decisions, reply choice, labels, waveforms, bar placement
import { describe, expect, it } from 'vitest';
import {
  BARS,
  CANCEL_AT,
  CAP,
  MIN_SECONDS,
  POOL,
  REPLY_AT,
  escapeHtml,
  fmtClock,
  fmtDuration,
  micOutcome,
  overflow,
  pickReply,
  placeBar,
  poolKey,
  previewText,
  replyKind,
  replyReached,
  typingSeconds,
  waveHeights,
} from '../packages/motion/examples/chat-thread/logic.ts';
import { scopeMotion } from 'motion';
import { createLive } from '../packages/motion/shared/live.ts';
import type { Ctx } from '../packages/motion/examples/chat-thread/ctx.ts';
import { createThread } from '../packages/motion/examples/chat-thread/thread.ts';
import { REPLIES, TURNS, makeConvos } from '../packages/motion/examples/chat-thread/script.ts';

describe('the 40-message cap', () => {
  it('drops only what does not fit', () => {
    expect(overflow(12)).toBe(0);
    expect(overflow(CAP)).toBe(0);
    expect(overflow(CAP + 1)).toBe(1);
    expect(overflow(CAP + 7)).toBe(7);
  });
  it('keeps animation keys bounded and unique among live bubbles, whatever the message ids are', () => {
    // Ids are not consecutive in a thread (seeded 1..4, sends from 1000), so keys come from a sequence number.
    const ids = [1, 2, 3, 4, ...Array.from({ length: 200 }, (_, i) => 1000 + i)];
    const keys = ids.map((_, seq) => poolKey(seq));
    for (let i = 0; i + CAP + 1 <= ids.length; i++) expect(new Set(keys.slice(i, i + CAP + 1)).size).toBe(CAP + 1);
    expect(poolKey(7)).toBe(poolKey(7 + POOL));
  });
});

describe('swipe to reply', () => {
  it('replies past the threshold, or on a quick flick over a shorter distance', () => {
    expect(replyReached(REPLY_AT, 0)).toBe(true);
    expect(replyReached(REPLY_AT - 1, 0)).toBe(false);
    expect(replyReached(REPLY_AT * 0.6, 900)).toBe(true);
    expect(replyReached(REPLY_AT * 0.3, 2000)).toBe(false);
    expect(replyReached(-200, -900)).toBe(false);
  });
});

describe('the mic release', () => {
  it('cancels below the cancel offset whatever else is true', () => {
    expect(micOutcome(CANCEL_AT - 1, 5)).toBe('cancel');
    expect(micOutcome(CANCEL_AT - 40, 0.1)).toBe('cancel');
  });
  it('sends from anywhere else once the note is long enough', () => {
    expect(micOutcome(0, 3)).toBe('send');
    expect(micOutcome(CANCEL_AT, MIN_SECONDS)).toBe('send');
    expect(micOutcome(-60, 1)).toBe('send');
  });
  it('treats a tap as too short', () => {
    expect(micOutcome(0, MIN_SECONDS - 0.01)).toBe('short');
  });
});

describe('labels', () => {
  it('formats clock times and durations', () => {
    expect(fmtClock(9 * 60 + 41)).toBe('9:41');
    expect(fmtClock(13 * 60 + 5)).toBe('13:05');
    expect(fmtClock(24 * 60 + 2)).toBe('0:02');
    expect(fmtDuration(0)).toBe('0:00');
    expect(fmtDuration(7.4)).toBe('0:07');
    expect(fmtDuration(65)).toBe('1:05');
  });
  it('shortens previews and marks voice notes', () => {
    expect(previewText({ kind: 'text', text: 'Hi', mine: false })).toBe('Hi');
    expect(previewText({ kind: 'text', text: 'Hi', mine: true })).toBe('You: Hi');
    expect(previewText({ kind: 'voice', text: '', mine: true, seconds: 7 })).toBe('You: Voice note 0:07');
    const long = previewText({ kind: 'text', text: 'x'.repeat(80), mine: false }, 20);
    expect(long).toHaveLength(20);
    expect(long.endsWith('…')).toBe(true);
  });
  it('never lets typed text become markup', () => {
    expect(escapeHtml('<img src=x onerror="a()"> & \'q\'')).not.toMatch(/[<>"']/);
  });
});

describe('waveforms', () => {
  it('are the same for the same seed and differ between seeds', () => {
    expect(waveHeights(3)).toEqual(waveHeights(3));
    expect(waveHeights(3)).not.toEqual(waveHeights(4));
  });
  it('stay in range with one bar per slot', () => {
    for (const seed of [1, 2, 1000, 123456]) {
      const w = waveHeights(seed);
      expect(w).toHaveLength(BARS);
      expect(Math.min(...w)).toBeGreaterThanOrEqual(0.18);
      expect(Math.max(...w)).toBeLessThanOrEqual(1);
    }
  });
});

describe('the friend replies', () => {
  it('sorts messages into kinds', () => {
    expect(replyKind({ kind: 'voice', text: '' })).toBe('voice');
    expect(replyKind({ kind: 'text', text: 'Thanks a lot' })).toBe('thanks');
    expect(replyKind({ kind: 'text', text: 'hey there' })).toBe('greeting');
    expect(replyKind({ kind: 'text', text: 'Lunch tomorrow?' })).toBe('plan');
    expect(replyKind({ kind: 'text', text: 'Is it far?' })).toBe('question');
    expect(replyKind({ kind: 'text', text: 'ok' })).toBe('other');
  });
  it('picks from the matching pool and steps through it', () => {
    const q = { kind: 'text', text: 'Is it far?' } as const;
    const seen = new Set(Array.from({ length: 4 }, (_, s) => pickReply(REPLIES, q, s)));
    expect(seen.size).toBe(REPLIES.question.length);
    for (const r of seen) expect(REPLIES.question).toContain(r);
    expect(pickReply(REPLIES, q, 2)).toBe(pickReply(REPLIES, q, 2));
  });
  it('types longer for longer replies, within bounds', () => {
    expect(typingSeconds('ok')).toBe(0.9);
    expect(typingSeconds('x'.repeat(500))).toBe(2.4);
    expect(typingSeconds('x'.repeat(40))).toBeGreaterThan(typingSeconds('x'.repeat(20)));
  });
});

describe('the reaction bar placement', () => {
  const area = { left: 100, top: 50, width: 400, height: 300 };
  const bar = { w: 270, h: 46 };
  it('leaves a bubble where it is when there is room above', () => {
    const p = placeBar({ left: 140, top: 200, width: 150, height: 40 }, area, false, bar);
    expect(p.bubbleY).toBe(150);
    expect(p.barY).toBe(150 - 46 - 8);
    expect(p.barX).toBe(40);
  });
  it('pushes a bubble near the top down to make room for the bar', () => {
    const p = placeBar({ left: 140, top: 40, width: 150, height: 40 }, area, false, bar);
    expect(p.bubbleY).toBe(46 + 8 + 8);
    expect(p.barY).toBeGreaterThanOrEqual(8);
  });
  it('aligns to the right edge for my bubbles and stays inside the area', () => {
    const p = placeBar({ left: 340, top: 200, width: 150, height: 40 }, area, true, bar);
    expect(p.barX).toBe(240 + 150 - 270);
    const far = placeBar({ left: 100, top: 200, width: 40, height: 40 }, area, true, bar);
    expect(far.barX).toBe(8);
  });
});

describe('the script', () => {
  it('makes fresh conversations of invented people', () => {
    const a = makeConvos();
    const b = makeConvos();
    expect(a.length).toBeGreaterThanOrEqual(4);
    const ids = a.flatMap((c) => c.msgs.map((m) => m.id));
    expect(new Set(ids).size).toBe(ids.length);
    a[0]!.msgs.pop();
    expect(b[0]!.msgs.length).toBeGreaterThan(a[0]!.msgs.length);
  });
  it('has pools for every kind and a card turn with every line', () => {
    for (const pool of Object.values(REPLIES)) expect(pool.length).toBeGreaterThan(1);
    for (const t of TURNS) expect(Object.values(t).every((v) => v !== '')).toBe(true);
  });
});

describe('the thread over a long chat', () => {
  it('holds at most the cap in records and rows, and few animations', async () => {
    // happy-dom's element animations reject `finished` when cancelled; without them Motion runs its JS animations.
    const proto = Element.prototype as { animate?: unknown };
    const waapi = proto.animate;
    proto.animate = undefined;
    const root = document.createElement('div');
    root.tabIndex = 0;
    const scroller = document.createElement('div');
    root.append(scroller);
    document.body.append(root);
    const live = createLive();
    const ctx: Ctx = { live, scope: scopeMotion(root), root, preview: true, signal: new AbortController().signal };
    const thread = createThread(ctx, scroller, { reply: () => undefined, hold: () => undefined });
    const convo = makeConvos()[0]!;
    thread.load(convo);
    for (let i = 0; i < 120; i++) {
      thread.add({ id: 1000 + i, mine: i % 2 === 0, kind: 'text', text: `message ${i}`, at: 600 + i });
      if (i % 20 === 0) await Promise.resolve();
    }
    await new Promise((r) => setTimeout(r, 20));
    const { recs, rows } = thread.counts;
    expect(recs).toBeLessThanOrEqual(CAP);
    // Rows: the records, the pad and the typing row at most.
    expect(rows).toBeLessThanOrEqual(CAP + 2);
    expect(live.size).toBeLessThan(CAP + 8);
    expect(thread.rec(1000)).toBeUndefined();
    expect(thread.rec(1119)).toBeDefined();
    live.kill();
    root.remove();
    proto.animate = waapi;
  });
});
