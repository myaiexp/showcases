// shiki example: markdown-it fences with diff and highlight notations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "markdown-it fences with diff and highlight notations",
  summary:
    'Fences with // [!code ++], // [!code --] and // [!code highlight] comments become diff and highlighted lines, because transformers from @shikijs/transformers are passed to the plugin. Two toggles show each transformer\'s effect.',
  section: "@shikijs/markdown-it",
  tags: ['fromHighlighter', 'transformers', 'transformerNotationDiff', 'transformerNotationHighlight'],
  docs: [
    'repo/docs/packages/markdown-it.md',
    'repo/packages/markdown-it/src/index.ts',
    'repo/packages/markdown-it/src/core.ts',
    'repo/packages/markdown-it/src/common.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
