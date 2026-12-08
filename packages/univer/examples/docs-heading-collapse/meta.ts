// univer example: Collapse heading sections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Collapse heading sections",
  summary: "In a modern document a heading can collapse its section: SetHeadingCollapsedCommand takes the document id, the heading's paragraphId and collapsed. The card folds and unfolds two sections.",
  section: "Docs",
  tags: ['SetHeadingCollapsedCommand', 'executeCommand', 'paragraphId', 'DocumentFlavor.MODERN'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/guides/docs/features/core-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
