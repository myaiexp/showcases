// Pocket Reader's pure pagination: whole-book layout, widow and orphan rules, reading position
import "./pretext-stub.ts";
import { beforeEach, describe, expect, it } from "vitest";
import {
  BOOK,
  CHAPTERS,
} from "../packages/pretext/examples/pocket-reader/book.ts";
import {
  chapterStarts,
  pageOf,
  paginate,
  posOfPage,
  type Page,
} from "../packages/pretext/examples/pocket-reader/paginate.ts";
import {
  preparedFor,
  typeFor,
} from "../packages/pretext/examples/pocket-reader/type.ts";
import { resetPretext } from "./pretext-stub.ts";

beforeEach(resetPretext);

const PAGE = { w: 300, h: 27 * 9 };
const lineText = (l: Page["lines"][number]): string =>
  l.frags.map((f) => (f.gap ? " " : "") + f.text).join("");
const flat = (s: string): string => s.replace(/[\s*|]/g, "");

describe("the book", () => {
  it("has five chapters of about four thousand words", () => {
    expect(CHAPTERS).toHaveLength(5);
    const words = CHAPTERS.flatMap((c) => c.paras)
      .join(" ")
      .split(/\s+/).length;
    expect(words).toBeGreaterThan(3500);
    expect(words).toBeLessThan(5000);
  });

  it("marks italics where an item break cannot split a word or a mark from its punctuation", () => {
    for (const ch of CHAPTERS) {
      for (const p of ch.paras) {
        expect(p.split("*").length % 2).toBe(1);
        expect(p).not.toMatch(/[^\s“(‘]\*[^\s*]/); // a mark opens after a space or an opening quote
        expect(p).not.toMatch(/(?:^|[\s“(‘])\*[^*]*[^\s*]\*[^\s]/); // and closes before a space or the end
      }
    }
  });
});

describe("paginate", () => {
  const type = typeFor(17);
  const pages = paginate(BOOK, PAGE, type);

  it("fills pages and starts each chapter on its own page", () => {
    expect(pages.length).toBeGreaterThan(20);
    const starts = chapterStarts(pages);
    expect(starts).toHaveLength(5);
    for (const s of starts) expect(pages[s]!.lines[0]!.kind).toBe("kicker");
    for (const pg of pages) {
      const bottom = Math.max(...pg.lines.map((l) => l.y + l.h));
      expect(bottom).toBeLessThanOrEqual(PAGE.h + 1e-6);
    }
  });

  it("sets every paragraph once, in order", () => {
    const seen = new Map<number, string>();
    for (const pg of pages)
      for (const l of pg.lines)
        if (l.kind === "body" || l.kind === "ornament")
          seen.set(l.para, (seen.get(l.para) ?? "") + lineText(l) + " ");
    const order = pages.flatMap((pg) => pg.lines.map((l) => l.para));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    BOOK.forEach((par, i) => {
      if (par.kind === "title") return;
      expect(flat(seen.get(i) ?? "")).toBe(flat((par.lead ?? "") + par.text));
    });
  });

  it("never leaves a lone first or last line of a paragraph at a page foot or head", () => {
    const total = new Map<number, number>();
    for (const pg of pages)
      for (const l of pg.lines)
        if (l.kind === "body") total.set(l.para, (total.get(l.para) ?? 0) + 1);
    pages.forEach((pg, i) => {
      const body = pg.lines.filter((l) => l.kind === "body");
      if (!body.length) return;
      const count = (para: number): number =>
        body.filter((l) => l.para === para).length;
      const head = body[0]!.para;
      const foot = body[body.length - 1]!.para;
      if (
        i > 0 &&
        pg.start.para === head &&
        pg.start.cursor.itemIndex + pg.start.cursor.segmentIndex > 0
      )
        expect(count(head)).toBeGreaterThan(1);
      if (total.get(foot)! > count(foot))
        expect(count(foot)).toBeGreaterThan(1);
    });
  });

  it("justifies a line to its slot and sets the paragraph last line ragged", () => {
    let justified = 0;
    for (const pg of pages) {
      for (const l of pg.lines) {
        if (l.justify === 0) continue;
        const gaps = l.frags.reduce(
          (n, f) => n + (f.gap ? 1 : 0) + (f.text.match(/ /g)?.length ?? 0),
          0,
        );
        expect(l.width + gaps * l.justify).toBeCloseTo(l.slot, 4);
        expect(l.justify).toBeLessThanOrEqual(type.px * 0.65);
        justified++;
      }
    }
    expect(justified).toBeGreaterThan(100);
  });

  it("puts the drop cap beside the opener and nothing on its three lines", () => {
    const capPage = pages.find((p) => p.cap)!;
    const opener = capPage.lines.filter((l) => l.kind === "body").slice(0, 3);
    expect(opener).toHaveLength(3);
    for (const l of opener) expect(l.x).toBeGreaterThan(20);
  });
});

describe("drop caps", () => {
  it("never leaves cap-indented lines on a page without their cap", () => {
    for (const px of [14, 17, 22])
      for (const w of [200, 300, 420])
        for (const rows of [5, 9, 14]) {
          const t = typeFor(px);
          const pgs = paginate(BOOK, { w, h: t.lh * rows }, t);
          for (const pg of pgs) {
            const indented = pg.lines.some(
              (l) =>
                l.kind === "body" &&
                BOOK[l.para]!.kind === "opener" &&
                l.x > 0,
            );
            if (indented) expect(pg.cap).not.toBeNull();
          }
        }
  });
});

describe("reading position", () => {
  it("finds the page holding the position after a type-size change", () => {
    const small = paginate(BOOK, PAGE, typeFor(15));
    const big = paginate(BOOK, PAGE, typeFor(22));
    expect(big.length).toBeGreaterThan(small.length);
    for (const at of [0, 7, Math.floor(small.length / 2), small.length - 1]) {
      const pos = posOfPage(small[at]!);
      const found = big[pageOf(big, pos)]!;
      const key = (p: { para: number; item: number; offset: number }): number =>
        p.para * 1e8 + p.item * 1e5 + p.offset;
      const first = posOfPage(found);
      expect(key(first)).toBeLessThanOrEqual(key(pos));
      const next = big[pageOf(big, pos) + 1];
      if (next) expect(key(posOfPage(next))).toBeGreaterThan(key(pos));
    }
  });

  it("memoises prepared paragraphs per size", () => {
    expect(preparedFor(BOOK, 19)).toBe(preparedFor(BOOK, 19));
    expect(preparedFor(BOOK, 19)).not.toBe(preparedFor(BOOK, 20));
  });
});
