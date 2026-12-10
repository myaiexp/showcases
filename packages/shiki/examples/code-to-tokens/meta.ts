// shiki example: Tokens as data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tokens as data",
  summary:
    "The same line of HTML split into the tokens Shiki coloured it with, each shown as a chip with its colour and offset. codeToTokens returns lines of tokens instead of HTML, so you can render code with your own elements or on a canvas.",
  section: "Usage",
  tags: ["codeToTokens", "tokens", "content", "color", "offset"],
  docs: ["repo/docs/guide/install.md", "repo/packages/types/src/tokens.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
