// shiki example: Minimap from tokens
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Minimap from tokens',
  summary:
    'A hundred-line file with a VS Code-style minimap beside it, both drawn from one codeToTokens call. Tokens are plain data (text, colour, offset), so the same result can become HTML spans, canvas bars or anything else.',
  section: 'Highlights',
  tags: ['codeToTokens', 'tokens', 'color', 'bg', 'fg'],
  docs: ['repo/docs/guide/install.md', 'repo/packages/types/src/tokens.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
