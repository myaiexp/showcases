// shiki example: Merging same-style tokens
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Merging same-style tokens",
  summary:
    "A JSON object rendered with and without mergeSameStyleTokens, each token span outlined and counted. Neighbouring tokens that end up the same colour become one span, which keeps big code blocks lighter on the DOM.",
  section: "Usage",
  tags: ["codeToHtml", "mergeSameStyleTokens"],
  docs: ["repo/packages/types/src/options.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
