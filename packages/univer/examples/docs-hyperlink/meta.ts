// univer example: Hyperlinks in a document
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Hyperlinks in a document",
  summary: "The Docs hyperlink preset adds links to documents. newRichText().text().link(text, url) builds a body with a link in it, and getData() turns it into the IDocumentData that createDocument takes; updateLink and removeLink edit it.",
  section: "Docs features",
  tags: ['UniverDocsHyperLinkPreset', 'newRichText', 'link', 'getLinks', 'updateLink', 'removeLink', 'getData', 'createDocument'],
  docs: [
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/guides/docs/features/hyper-link-md.md',
    'pages/docs-univer-ai/guides/docs/model/document-body-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
