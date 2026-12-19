// pretext showcase: an e-reader that paginates a whole book
import { defineShowcase } from "@/types.ts";

export default defineShowcase({
  title: "Pocket Reader",
  summary:
    "A short story in five chapters, paginated whole before a page is painted: rich-inline paragraphs of roman, italic and small-caps type, a drop cap and a balanced title for each chapter, and no lone line at a page foot or head. Swipe or tap to turn pages, or scrub the chapter ticks. Make the type larger or smaller and the whole book repaginates at once, landing on the same sentence.",
  tags: [
    "prepareRichInline",
    "layoutNextRichInlineLineRange",
    "materializeRichInlineLineRange",
    "prepareWithSegments",
    "walkLineRanges",
    "layoutWithLines",
    "measureNaturalWidth",
  ],
  docs: ["repo/README.md"],
  added: "2026-12-19",
});
