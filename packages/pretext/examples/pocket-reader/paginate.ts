// Pagination of the whole book, with widow and orphan control
import {
  layoutWithLines,
  measureNaturalWidth,
  prepareWithSegments,
  walkLineRanges,
} from "@chenglou/pretext";
import {
  layoutNextRichInlineLineRange,
  materializeRichInlineLineRange,
  type RichInlineCursor,
} from "@chenglou/pretext/rich-inline";
import { SERIF } from "../../shared/fonts.ts";
import { faces, preparedFor, type Prep } from "./type.ts";
import type {
  Face,
  Frag,
  Page,
  PageLine,
  Paragraph,
  Pos,
  TypeSpec,
} from "./types.ts";

export type { Page, PageLine, Paragraph, Pos, TypeSpec } from "./types.ts";

/** The drop cap's font at a size in px. */
export const capFont = (px: number): string => `700 ${px}px ${SERIF}`;

const ZERO: RichInlineCursor = {
  itemIndex: 0,
  segmentIndex: 0,
  graphemeIndex: 0,
};
const OPENER_LINES = 3;

type Raw = Omit<PageLine, "y"> & { end: RichInlineCursor };

/** The narrowest width that keeps the title's line count at `max`, so its lines come out even. */
export function balancedWidth(text: string, font: string, max: number): number {
  const p = prepareWithSegments(text, font);
  const target = walkLineRanges(p, max, () => {});
  let lo = 1;
  let hi = Math.floor(max);
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (walkLineRanges(p, mid, () => {}) <= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const textLine = (
  para: number,
  kind: PageLine["kind"],
  text: string,
  face: Face,
  W: number,
  h: number,
): Omit<PageLine, "y"> => {
  const width = measureNaturalWidth(
    prepareWithSegments(text, face.font, { letterSpacing: face.ls }),
  );
  return {
    para,
    kind,
    x: Math.max(0, (W - width) / 2),
    h,
    slot: W,
    width,
    justify: 0,
    frags: [{ item: 0, text, face, gap: null }],
    from: [0, 0],
    to: [0, text.length],
  };
};

/** A chapter's kicker and balanced title, centred; the block's height is a whole number of body lines. */
function titleBlock(
  par: Paragraph,
  index: number,
  W: number,
  spec: TypeSpec,
): { lines: PageLine[]; height: number } {
  const f = faces(spec.px);
  const lines: PageLine[] = [];
  const kickerY = spec.lh;
  lines.push({
    ...textLine(index, "kicker", par.kicker ?? "", f.kicker, W, spec.lh),
    y: kickerY,
  });
  const bw = balancedWidth(par.text, f.title.font, W * 0.94);
  const titleLh = Math.round(Math.round(spec.px * 1.7) * 1.15);
  const laid = layoutWithLines(
    prepareWithSegments(par.text, f.title.font),
    bw,
    titleLh,
  );
  let y = kickerY + spec.lh;
  for (const ln of laid.lines) {
    lines.push({
      ...textLine(index, "title", ln.text, f.title, W, titleLh),
      y,
    });
    y += titleLh;
  }
  return { lines, height: Math.ceil((y + spec.lh * 0.5) / spec.lh) * spec.lh };
}

/** All of a body paragraph's lines at the page width; an opener's first three clear the drop cap. */
function paragraphLines(
  par: Paragraph,
  index: number,
  prep: Prep,
  W: number,
  spec: TypeSpec,
  capW: number,
): Raw[] {
  const out: Raw[] = [];
  let cursor: RichInlineCursor | undefined;
  for (let i = 0; i < 4000; i++) {
    const x =
      par.kind === "opener"
        ? i < OPENER_LINES
          ? capW
          : 0
        : par.kind === "text" && i === 0
          ? spec.indent
          : 0;
    const slot = W - x;
    const range = layoutNextRichInlineLineRange(prep.prepared, slot, cursor);
    if (!range) break;
    const line = materializeRichInlineLineRange(prep.prepared, range);
    const frags: Frag[] = line.fragments.map((f) => ({
      item: f.itemIndex,
      text: f.text,
      face: prep.faces[f.itemIndex]!,
      gap: f.gapBefore > 0 ? prep.faces[f.gapItemIndex]! : null,
    }));
    if (frags.length)
      frags[frags.length - 1]!.text = frags[frags.length - 1]!.text.trimEnd();
    if (frags.length) frags[0]!.gap = null;
    const first = line.fragments[0]!;
    const last = line.fragments[line.fragments.length - 1]!;
    out.push({
      para: index,
      kind: "body",
      x,
      h: spec.lh,
      slot,
      width: line.width,
      justify: 0,
      frags,
      from: [first.itemIndex, first.sourceStart],
      to: [last.itemIndex, last.sourceEnd],
      end: line.end,
    });
    cursor = line.end;
  }
  // Justify every line but the paragraph's last: slack over the inner gaps, unless that opens rivers.
  out.forEach((ln, i) => {
    if (i === out.length - 1) return;
    const gaps = ln.frags.reduce(
      (n, f) => n + (f.gap ? 1 : 0) + (f.text.match(/ /g)?.length ?? 0),
      0,
    );
    const j = gaps ? (ln.slot - ln.width) / gaps : 0;
    ln.justify = j > 0 && j <= spec.px * 0.65 ? j : 0;
  });
  return out;
}

/** Lays the whole book out: page `w` × `h` is the text box, so each page holds `floor(h / lh)` lines. */
export function paginate(
  book: Paragraph[],
  page: { w: number; h: number },
  type: TypeSpec,
): Page[] {
  const preps = preparedFor(book, type.px);
  const f = faces(type.px);
  const { w: W, h: H } = page;
  const pages: Page[] = [];
  let cur: Page | null = null;
  let y = 0;
  const open = (para: number, cursor: RichInlineCursor): Page => {
    y = 0;
    cur = {
      start: { para, cursor },
      chapter: book[para]!.chapter,
      lines: [],
      cap: null,
    };
    pages.push(cur);
    return cur;
  };

  book.forEach((par, index) => {
    if (par.kind === "title") {
      const block = titleBlock(par, index, W, type);
      const pg = open(index, ZERO);
      pg.lines.push(...block.lines);
      y = block.height;
      return;
    }
    const prep = preps[index];
    let lines: Raw[];
    let capW = 0;
    if (par.kind === "ornament") {
      lines = [
        {
          ...textLine(index, "ornament", par.text, f.ornament, W, type.lh),
          end: ZERO,
        },
      ];
    } else {
      if (par.kind === "opener") {
        capW =
          Math.ceil(
            measureNaturalWidth(
              prepareWithSegments(par.cap ?? "", capFont(f.capPx)),
            ),
          ) + 6;
      }
      lines = paragraphLines(par, index, prep!, W, type, capW);
    }
    let at = 0;
    while (at < lines.length) {
      const pg: Page = cur ?? open(index, at === 0 ? ZERO : lines[at - 1]!.end);
      const remaining = lines.length - at;
      let k = Math.min(remaining, Math.floor((H - y) / type.lh + 1e-6));
      if (k < remaining) {
        if (remaining - k === 1) k--; // a lone last line would open the next page
        if (at === 0 && k === 1) k = 0; // a lone first line would close this one
        // an opener's cap-indented lines must stay on the page that carries the cap
        if (par.kind === "opener" && at === 0 && k < OPENER_LINES) k = 0;
      }
      if (k <= 0) {
        if (pg.lines.length > 0) {
          cur = null;
          continue;
        }
        k = 1; // a page too short to hold the rules still advances
      }
      for (let i = 0; i < k; i++) {
        const { end: _end, ...line } = lines[at + i]!;
        if (par.kind === "opener" && at + i === 0) {
          pg.cap = {
            letter: par.cap ?? "",
            x: 0,
            y: y + 2.5 * type.lh + 0.366 * type.px - 0.866 * f.capPx,
            font: capFont(f.capPx),
          };
        }
        pg.lines.push({ ...line, y });
        y += line.h;
      }
      at += k;
      if (at < lines.length) cur = null;
    }
  });
  return pages;
}

const cmp = (a: Pos, b: Pos): number =>
  a.para - b.para || a.item - b.item || a.offset - b.offset;

/** Where a page begins in the text, independent of any layout. */
export function posOfPage(page: Page): Pos {
  const line = page.lines[0]!;
  return { para: line.para, item: line.from[0], offset: line.from[1] };
}

/** The page whose lines hold `pos`: the last page that starts at or before it. */
export function pageOf(pages: Page[], pos: Pos): number {
  let lo = 0;
  let hi = pages.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cmp(posOfPage(pages[mid]!), pos) <= 0) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Index of the first page of each chapter. */
export function chapterStarts(pages: Page[]): number[] {
  const starts: number[] = [];
  pages.forEach((p, i) => {
    if (starts[p.chapter] === undefined) starts[p.chapter] = i;
  });
  return starts;
}
