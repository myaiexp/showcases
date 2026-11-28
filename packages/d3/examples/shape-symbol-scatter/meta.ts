// d3 example: Symbols as scatter markers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Symbols as scatter markers",
  summary: "A scatter plot whose points are symbols: shape from scaleOrdinal over symbolsStroke for the category, size from scaleSqrt for a third value. The points drift and the symbol generator redraws them each frame.",
  section: "d3-shape",
  tags: ["symbol","symbol.type","symbol.size","symbolsStroke","scaleOrdinal","scaleSqrt"],
  docs: [
    "repo/docs/d3-shape/symbol.md",
    "repo/docs/d3-scale/ordinal.md",
    "repo/docs/d3-scale/pow.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
