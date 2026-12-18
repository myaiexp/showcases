// univer example: Report typed live
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Report typed live',
  summary:
    'Univer Docs written from code: createDocument from a small IDocumentData snapshot, then a script appends paragraphs, gives them title and heading styles and types their text in a few letters at a time.',
  section: 'Highlights',
  tags: ['UniverDocsCorePreset', 'createDocument', 'appendParagraph', 'appendText', 'setStyle', 'NamedStyleType', 'getParagraphs'],
  docs: [
    'pages/docs-univer-ai/guides/docs/getting-started/installation-md.md',
    'pages/docs-univer-ai/guides/docs/features/core/docs-api-md.md',
    'pages/docs-univer-ai/guides/docs/model/document-data-md.md',
    'pages/docs-univer-ai/guides/docs/model/text-runs-and-paragraphs-md.md',
    'pages/docs-univer-ai/reference/facade/document-md.md',
    'pages/docs-univer-ai/reference/facade/document-paragraph-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
