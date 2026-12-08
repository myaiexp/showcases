// univer example: Create a document
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Create a document",
  summary: "createDocument(IDocumentData) opens a document from a snapshot: an id, a documentStyle and a body whose text lives in dataStream. save() returns the snapshot again. The card grows the document line by line.",
  section: "Docs",
  tags: ['createDocument', 'IDocumentData', 'IDocumentBody', 'dataStream', 'save', 'appendParagraph'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/guides/docs/model/document-data-md.md',
    'pages/docs-univer-ai/guides/docs/model/document-body-md.md',
    'pages/docs-univer-ai/guides/docs/features/core-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
