// univer example: Notes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Notes",
  summary: "range.createOrUpdateNote({ note, width, height, show }) puts a plain note on a cell, shown or hidden; getNotes() and deleteNote() read and remove them. The card adds a shown note and swaps its text.",
  section: "Comments and notes",
  tags: ['createOrUpdateNote', 'getNote', 'getNotes', 'deleteNote'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/notes-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
