// Paints one row into a pooled element: day pill, sender label, avatar and a bubble set line by line
import { materializeRichInlineLineRange, walkRichInlineLineRanges, type RichInlineFragment } from '@chenglou/pretext/rich-inline';
import { EMOJI } from './emoji.ts';
import { FONTS, M, type Row } from './rows.ts';
import { crew } from './thread.ts';

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

export function dayLabel(ts: number, now = Date.now()): string {
  const days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / 864e5);
  return days === 0 ? 'Today' : days === 1 ? 'Yesterday' : dayFmt.format(ts);
}

function div(cls: string, parent: HTMLElement, text?: string): HTMLDivElement {
  const d = document.createElement('div');
  d.className = cls;
  if (text !== undefined) d.textContent = text;
  parent.append(d);
  return d;
}

function span(cls: string, font: string, text: string): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = cls;
  s.style.font = font;
  s.textContent = text;
  return s;
}

/** One fragment as its own element, painted per the README: chips inline-block and nowrap, items at line-height 1. */
function fragment(row: Row, f: RichInlineFragment, out: HTMLElement): void {
  if (f.gapBefore > 0) {
    // The gap is a space in the font of item gapItemIndex.
    const kind = row.tokens[f.gapItemIndex]?.kind;
    out.append(span('g', kind === 'chip' ? FONTS.chip : kind === 'bold' ? FONTS.bold : FONTS.text, ' '));
  }
  const tok = row.tokens[f.itemIndex]!;
  if (tok.kind === 'emoji') {
    const e = document.createElement('span');
    e.className = 'emo';
    e.innerHTML = EMOJI[tok.text]!;
    out.append(e);
  } else if (tok.kind === 'chip') out.append(span('chip', FONTS.chip, f.text));
  else out.append(span(tok.kind === 'bold' ? 'b' : 't', tok.kind === 'bold' ? FONTS.bold : FONTS.text, f.text));
}

/** Rebuilds `el`'s children for `row` in a list `width` px wide; `textW` is the bubble's text width. */
export function paintRow(el: HTMLElement, row: Row, width: number, textW: number): HTMLElement {
  el.textContent = '';
  el.className = 'row';
  let y = 0;
  if (row.showDay) {
    const d = div('day', el);
    d.style.height = `${M.dayH}px`;
    d.append(span('', '', dayLabel(row.msg.ts)));
    y = M.dayH;
  }
  const member = crew(row.msg.who);
  const x = row.own ? width - M.side - row.bw : M.side + M.avatar + M.avatarGap;
  if (row.showName) {
    const l = div('lbl', el);
    l.style.cssText = `top:${y + M.gapRun}px;height:${M.labelH}px;${row.own ? `right:${M.side}px` : `left:${x}px`}`;
    if (!row.own) {
      const n = span('who', '', member.name);
      n.style.color = member.color;
      l.append(n);
    }
    l.append(span('time', '', timeFmt.format(row.msg.ts)));
    y += M.gapRun + M.labelH;
    if (!row.own) {
      const a = div('av', el, member.name[0]);
      a.style.cssText = `left:${M.side}px;top:${y}px;background:${member.color}`;
    }
  } else y += M.gapCont;
  const b = div(row.own ? 'bub own' : 'bub', el);
  b.style.cssText = `left:${x}px;top:${y}px;width:${row.bw}px;height:${row.bh}px`;
  walkRichInlineLineRanges(row.prepared, textW, (range) => {
    const line = div('ln', b);
    for (const f of materializeRichInlineLineRange(row.prepared, range).fragments) fragment(row, f, line);
  });
  return b;
}
