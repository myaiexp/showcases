// Shared shapes for the book's data files and the paginator
import type { RichInlineCursor } from "@chenglou/pretext/rich-inline";

/**
 * One chapter file. Paragraph strings mark italics with `*like this*` (a mark opens after a space or
 * a quote and closes before a space). The first paragraph reads `Cap|LEAD IN| rest of the text`:
 * the drop-cap letter, the words set in small caps (already capitals), then the roman text.
 * A paragraph of `* * *` is a scene break.
 */
export type ChapterData = { numeral: string; title: string; paras: string[] };

export type Kind = "title" | "opener" | "text" | "flush" | "ornament";

export type Paragraph = {
  kind: Kind;
  chapter: number;
  text: string;
  /** Opener: the drop-cap letter and the small-caps lead. Title: the kicker above it. */
  cap?: string;
  lead?: string;
  kicker?: string;
};

export type TypeSpec = { px: number; lh: number; indent: number };

/** A font and the letter spacing it was prepared with: CSS must paint exactly these. */
export type Face = { font: string; ls: number };

/** One painted piece of a line. `gap` is the space before it, in the face of the item that owns it. */
export type Frag = { item: number; text: string; face: Face; gap: Face | null };

export type PageLine = {
  para: number;
  kind: "kicker" | "title" | "body" | "ornament";
  x: number;
  y: number;
  h: number;
  slot: number;
  width: number;
  /** word-spacing in px for a justified line, 0 when ragged. */
  justify: number;
  frags: Frag[];
  /** Item index and offset in that item's text where the line starts and ends. */
  from: [number, number];
  to: [number, number];
};

export type Page = {
  start: { para: number; cursor: RichInlineCursor };
  chapter: number;
  lines: PageLine[];
  cap: null | { letter: string; x: number; y: number; font: string };
};

/** Reading position that survives a type-size change: it names text, not a layout. */
export type Pos = { para: number; item: number; offset: number };
