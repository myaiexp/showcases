// univer example: Images in a document
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Images in a document",
  summary: "document.insertImage({ source, imageSourceType, width, wrappingStyle }) inserts a picture; the returned FDocumentImage resizes, rotates and rewraps it. The card resizes and rotates a canvas-drawn picture inline with the text.",
  section: "Docs features",
  tags: ['UniverDocsDrawingPreset', 'insertImage', 'FDocumentImage', 'setSize', 'setRotate', 'setWrappingStyle'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/guides/docs/features/images-md.md',
    'pages/docs-univer-ai/reference/facade/document-image-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
