// univer example: Undo and redo a document
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Undo and redo a document",
  summary: "document.undo() and redo() walk the edit history, since every change is a command. The card types, undoes step by step, then redoes.",
  section: "Docs",
  tags: ['undo', 'redo', 'appendParagraph', 'insertText'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/guides/docs/features/core/general-api-md.md',
    'pages/docs-univer-ai/reference/facade/document-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
