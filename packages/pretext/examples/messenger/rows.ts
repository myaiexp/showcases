// A loaded message as a row: its prepared text, its run position and its pixel sizes
import { prepareRichInline, type PreparedRichInline } from '@chenglou/pretext/rich-inline';
import { SANS } from '../../shared/fonts.ts';
import { bubbleSize, toItems, tokenize, type Fonts, type Token } from './measure.ts';
import { ME, type Msg } from './thread.ts';

export const FONTS: Fonts = {
  text: `400 15px ${SANS}`,
  bold: `600 15px ${SANS}`,
  chip: `600 13px ${SANS}`,
  chipPad: 12, // 5px padding + 1px border, both sides
  emoji: 18,
};

export const M = {
  lh: 21,
  padX: 12,
  padY: 8,
  dayH: 40,
  labelH: 20,
  gapRun: 12,
  gapCont: 3,
  avatar: 32,
  avatarGap: 8,
  side: 12,
  endPad: 14,
  typingH: 46,
};

export type Row = {
  msg: Msg;
  tokens: Token[];
  prepared: PreparedRichInline;
  showDay: boolean;
  showName: boolean;
  own: boolean;
  /** Bubble size, then the whole slot's height. */
  bw: number;
  bh: number;
  lines: number;
  h: number;
};

const sameDay = (a: number, b: number): boolean => new Date(a).toDateString() === new Date(b).toDateString();

/** Prepares a message once: tokens and rich-inline handle. Sizes come from `sizeRow`. */
export function makeRow(msg: Msg, prev: Msg | undefined): Row {
  const row = {
    msg,
    tokens: tokenize(msg.text),
    prepared: prepareRichInline(toItems(msg.text, FONTS)),
    own: msg.who === ME,
    bw: 0,
    bh: 0,
    lines: 0,
    h: 0,
  } as Row;
  restyle(row, prev);
  return row;
}

/** A new run starts at another sender, after a five-minute pause or on another day. */
export function restyle(row: Row, prev: Msg | undefined): void {
  row.showDay = !prev || !sameDay(prev.ts, row.msg.ts);
  row.showName = row.showDay || prev!.who !== row.msg.who || row.msg.ts - prev!.ts > 5 * 60e3;
}

/** The widest bubble text for a list `width` wide. */
export function maxText(width: number): number {
  const room = width - 2 * M.side - M.avatar - M.avatarGap;
  return Math.max(80, Math.min(440, Math.floor(room * 0.88)) - 2 * M.padX);
}

/** Bubble size and slot height at this text width (one measureRichInlineStats call). */
export function sizeRow(row: Row, textW: number): void {
  const b = bubbleSize(row.prepared, textW, M.lh, { x: M.padX, y: M.padY });
  row.bw = b.width;
  row.bh = b.height;
  row.lines = b.lines;
  row.h = (row.showDay ? M.dayH : 0) + (row.showName ? M.gapRun + M.labelH : M.gapCont) + row.bh;
}
