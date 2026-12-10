// shiki example: Tokens with several themes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tokens with several themes",
  summary:
    "Each token of a line shown with the colour three themes give it, side by side. codeToTokensWithThemes tokenizes once and returns a variants object per token, keyed by the names you chose for the themes.",
  section: "Usage",
  tags: ["codeToTokensWithThemes", "variants", "themes"],
  docs: ["repo/packages/types/src/highlighter.ts", "repo/packages/types/src/tokens.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
