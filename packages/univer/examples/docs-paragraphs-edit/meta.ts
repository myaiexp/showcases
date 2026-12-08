// univer example: Add, replace and remove paragraphs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Add, replace and remove paragraphs",
  summary: "appendParagraph and insertParagraph add paragraphs, FDocumentParagraph.setText and appendText change one, and remove() deletes it. The card runs the sequence over a short list of lines.",
  section: "Docs",
  tags: ['appendParagraph', 'insertParagraph', 'setText', 'appendText', 'remove', 'getParagraphs'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/reference/facade/document-md.md',
    'pages/docs-univer-ai/reference/facade/document-paragraph-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
