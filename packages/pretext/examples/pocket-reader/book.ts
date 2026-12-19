// The book: five chapter files flattened into one paragraph list
import ch1 from "./ch1.ts";
import ch2 from "./ch2.ts";
import ch3 from "./ch3.ts";
import ch4 from "./ch4.ts";
import ch5 from "./ch5.ts";
import type { ChapterData, Paragraph } from "./types.ts";

export const TITLE = "The Island Hour";
export const CHAPTERS: ChapterData[] = [ch1, ch2, ch3, ch4, ch5];

/** Turns chapter data into paragraphs: a title block, an opener with its cap, then text and breaks. */
export function buildBook(chapters: ChapterData[]): Paragraph[] {
  const out: Paragraph[] = [];
  chapters.forEach((ch, chapter) => {
    out.push({
      kind: "title",
      chapter,
      text: ch.title,
      kicker: `CHAPTER ${ch.numeral}`,
    });
    let flush = false;
    ch.paras.forEach((raw, i) => {
      if (raw === "* * *") {
        out.push({ kind: "ornament", chapter, text: "· · ·" });
        flush = true;
      } else if (i === 0) {
        const [cap = "", lead = "", rest = ""] = raw.split("|");
        out.push({ kind: "opener", chapter, text: rest, cap, lead });
      } else {
        out.push({ kind: flush ? "flush" : "text", chapter, text: raw });
        flush = false;
      }
    });
  });
  return out;
}

export const BOOK: Paragraph[] = buildBook(CHAPTERS);
