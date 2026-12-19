// Pure chat logic: message types, caps, swipe and mic decisions, reply choice, clock labels, waveforms, bar placement
export interface Quote {
  who: string;
  text: string;
}

export interface Msg {
  id: number;
  mine: boolean;
  kind: 'text' | 'voice';
  text: string;
  /** Minutes since midnight on the piece's own clock. */
  at: number;
  quote?: Quote;
  reaction?: string;
  /** Voice notes: length in seconds and the seed their waveform is drawn from. */
  seconds?: number;
  seed?: number;
}

export interface Convo {
  id: string;
  name: string;
  seed: number;
  status: string;
  msgs: Msg[];
  unread: number;
  typing: boolean;
  replies: number;
}

export const CAP = 40;
/** Slot keys and animation pools are indexed by a bubble's per-thread sequence number modulo this, so they stay bounded. */
export const POOL = CAP + 8;
export const BARS = 22;
/** Seconds a press must be held on a bubble to open its reactions. */
export const HOLD = 0.45;
/** Pointer travel (px) that counts as a swipe to reply, and the elasticity that shows a third of it. */
export const REPLY_AT = 72;
export const REPLY_ELASTIC = 0.45;
/** Mic drag offset (px) past which a release cancels the recording, and the shortest note worth sending. */
export const CANCEL_AT = -100;
export const MIN_SECONDS = 0.6;
export const REACTIONS = ['❤️', '😂', '👍', '😮', '🙏', '🔥'] as const;

/** `seq` counts bubbles built in a thread (ids are not consecutive), so at most CAP + 1 live ones never share a key. */
export const poolKey = (seq: number): string => `m${seq % POOL}`;

/** How many of the oldest messages to drop so `count` fits the cap. */
export const overflow = (count: number, cap = CAP): number => Math.max(0, count - cap);

/** A swipe replies when it went far enough, or was a quick flick that went a fair way. */
export function replyReached(offsetX: number, velocityX: number): boolean {
  return offsetX >= REPLY_AT || (offsetX >= REPLY_AT * 0.55 && velocityX > 700);
}

export type MicOutcome = 'cancel' | 'short' | 'send';

/** What releasing the mic does: decided from where the drag ended, never from the press's `success`. */
export function micOutcome(x: number, seconds: number): MicOutcome {
  if (x < CANCEL_AT) return 'cancel';
  return seconds < MIN_SECONDS ? 'short' : 'send';
}

/** Text for innerHTML: what people type never becomes markup. */
export const escapeHtml = (s: string): string => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** 9:41 style label for minutes since midnight. */
export function fmtClock(min: number): string {
  const m = ((Math.floor(min) % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${pad2(m % 60)}`;
}

/** 0:07 style label for seconds. */
export function fmtDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${pad2(s % 60)}`;
}

function rng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `n` bar heights in 0.18..1 for a voice note, smoothed so neighbours look like speech. */
export function waveHeights(seed: number, n = BARS): number[] {
  const r = rng(seed * 7919 + 13);
  const out: number[] = [];
  let prev = 0.5;
  for (let i = 0; i < n; i++) {
    prev = prev * 0.45 + r() * 0.55;
    const swell = 0.65 + 0.35 * Math.sin((i / Math.max(1, n - 1)) * Math.PI);
    out.push(Math.round(Math.min(1, Math.max(0.18, (0.2 + prev * 0.9) * swell)) * 100) / 100);
  }
  return out;
}

export type ReplyKind = 'question' | 'thanks' | 'greeting' | 'plan' | 'voice' | 'other';

export function replyKind(msg: Pick<Msg, 'kind' | 'text'>): ReplyKind {
  if (msg.kind === 'voice') return 'voice';
  const t = msg.text.toLowerCase();
  if (/\b(thanks|thank you|thx|cheers)\b/.test(t)) return 'thanks';
  if (/\b(hi|hey|hello|morning|evening)\b/.test(t)) return 'greeting';
  if (/\b(lunch|dinner|coffee|saturday|sunday|tomorrow|tonight|meet|walk|hike|train|ferry)\b/.test(t)) return 'plan';
  if (t.includes('?')) return 'question';
  return 'other';
}

const hash = (s: string): number => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** The friend's reply to `last`: from its kind's pool, stepping through it as the chat goes on. */
export function pickReply(pools: Record<ReplyKind, readonly string[]>, last: Pick<Msg, 'kind' | 'text'>, step: number): string {
  const pool = pools[replyKind(last)];
  return pool[(hash(last.text) + step) % pool.length]!;
}

/** Seconds the typing indicator shows before a reply of this text lands. */
export const typingSeconds = (text: string): number => Math.min(2.4, Math.max(0.9, 0.5 + text.length * 0.035));

/** One line for the conversation list. */
export function previewText(msg: Pick<Msg, 'kind' | 'text' | 'mine' | 'seconds'>, max = 34): string {
  const body = msg.kind === 'voice' ? `Voice note ${fmtDuration(msg.seconds ?? 0)}` : msg.text;
  const line = msg.mine ? `You: ${body}` : body;
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/**
 * Where the lifted bubble and its reaction bar go inside the thread's box: the bubble keeps its place
 * unless that leaves no room above it for the bar (or pushes it off the bottom), the bar sits above
 * it and lines up with the bubble's own side.
 */
export function placeBar(bubble: Box, area: Box, mine: boolean, bar: { w: number; h: number }, gap = 8, pad = 8): { bubbleY: number; barX: number; barY: number } {
  const top = bubble.top - area.top;
  const bubbleY = clamp(top, bar.h + gap + pad, area.height - bubble.height - pad);
  const left = bubble.left - area.left;
  const barX = clamp(mine ? left + bubble.width - bar.w : left, pad, area.width - bar.w - pad);
  return { bubbleY, barX, barY: bubbleY - bar.h - gap };
}
