// univer example: Links in rich text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Links in rich text",
  summary: "newRichText().text().link().text() builds rich text with a link inside a longer sentence; setRichTextValueForCell puts it in a cell. updateLink and removeLink edit it afterwards.",
  section: "Hyperlinks",
  tags: ['newRichText', 'link', 'getLinks', 'updateLink', 'removeLink', 'setRichTextValueForCell'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/hyper-link-md.md',
    'pages/docs-univer-ai/guides/docs/features/hyper-link-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
