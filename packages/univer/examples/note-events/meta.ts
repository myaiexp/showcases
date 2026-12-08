// univer example: Note events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Note events",
  summary: "SheetNoteAdd, SheetNoteUpdate, SheetNoteShow, SheetNoteHide and SheetNoteDelete report each change, and BeforeSheetNoteDelete can cancel one. The log shows a guarded note surviving a delete.",
  section: "Comments and notes",
  tags: ['addEvent', 'SheetNoteAdd', 'SheetNoteUpdate', 'SheetNoteDelete', 'BeforeSheetNoteDelete'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/notes-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
