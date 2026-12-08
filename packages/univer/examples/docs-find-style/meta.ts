// univer example: Find text in a paragraph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Find text in a paragraph",
  summary: "paragraph.findAllText(text) returns one range per literal match, and each range takes setTextStyle. The card highlights every \"the\", then every \"cat\".",
  section: "Docs",
  tags: ['findAllText', 'findText', 'getTextRange', 'setTextStyle'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/reference/facade/document-paragraph-md.md',
    'pages/docs-univer-ai/reference/facade/document-text-range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
