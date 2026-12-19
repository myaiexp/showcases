// Type for the book: faces, rich-inline items, memo of prepared paragraphs
import {
  prepareRichInline,
  type PreparedRichInline,
  type RichInlineItem,
} from "@chenglou/pretext/rich-inline";
import { SANS, SERIF } from "../../shared/fonts.ts";
import type { Face, Paragraph, TypeSpec } from "./types.ts";

export const typeFor = (px: number): TypeSpec => ({
  px,
  lh: Math.round(px * 1.6),
  indent: Math.round(px * 1.4),
});

/** Every face the book uses at a body size; whole-pixel sizes, since Firefox rounds canvas sizes. */
export function faces(
  px: number,
): Record<
  "roman" | "italic" | "caps" | "kicker" | "title" | "ornament",
  Face
> & { capPx: number } {
  return {
    roman: { font: `400 ${px}px ${SERIF}`, ls: 0 },
    italic: { font: `italic 400 ${px}px ${SERIF}`, ls: 0 },
    // Small caps are faked: the lead words are written in capitals and set smaller in Inter.
    caps: {
      font: `600 ${Math.round(px * 0.76)}px ${SANS}`,
      ls: Math.max(0.5, Math.round(px * 0.06 * 2) / 2),
    },
    kicker: {
      font: `600 ${Math.round(px * 0.64)}px ${SANS}`,
      ls: Math.round(px * 0.18),
    },
    title: { font: `700 ${Math.round(px * 1.7)}px ${SERIF}`, ls: 0 },
    ornament: { font: `400 ${px}px ${SERIF}`, ls: 0 },
    capPx: Math.round((2 * typeFor(px).lh + 0.7 * px) / 0.7),
  };
}

export type Prep = { prepared: PreparedRichInline; faces: Face[] };

/** The paragraph's items: an opener's small-caps lead, then roman and italic runs split at `*`. */
export function itemsOf(
  par: Paragraph,
  px: number,
): { items: RichInlineItem[]; faces: Face[] } {
  const f = faces(px);
  const items: RichInlineItem[] = [];
  const used: Face[] = [];
  const add = (text: string, face: Face): void => {
    if (!text) return;
    items.push(
      face.ls
        ? { text, font: face.font, letterSpacing: face.ls }
        : { text, font: face.font },
    );
    used.push(face);
  };
  if (par.kind === "opener") add(par.lead ?? "", f.caps);
  par.text.split("*").forEach((run, i) => add(run, i % 2 ? f.italic : f.roman));
  return { items, faces: used };
}

const memo = new WeakMap<Paragraph[], Map<number, Array<Prep | null>>>();

/** Prepared paragraphs per type size, kept per book (at most eight sizes), so A- and A+ re-prepare nothing. */
export function preparedFor(book: Paragraph[], px: number): Array<Prep | null> {
  let sizes = memo.get(book);
  if (!sizes) memo.set(book, (sizes = new Map()));
  let list = sizes.get(px);
  if (!list) {
    if (sizes.size >= 8) sizes.clear();
    list = book.map((par) => {
      if (par.kind === "title" || par.kind === "ornament") return null;
      const { items, faces: used } = itemsOf(par, px);
      return { prepared: prepareRichInline(items), faces: used };
    });
    sizes.set(px, list);
  }
  return list;
}
