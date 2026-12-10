// shiki example: codeToTokensBase
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "codeToTokensBase",
  summary:
    "The bare 2D array: one row per line, one coloured cell per token, with nothing else around it. codeToTokensBase is the single-theme tokenizer under codeToTokens, without the background, foreground or grammar state.",
  section: "Usage",
  tags: ["codeToTokensBase", "ThemedToken"],
  docs: ["repo/packages/types/src/highlighter.ts", "repo/packages/types/src/tokens.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
