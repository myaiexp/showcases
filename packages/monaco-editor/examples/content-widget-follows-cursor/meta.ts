// monaco-editor example: Content widget at the cursor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Content widget at the cursor",
  summary: "An IContentWidget is a DOM node pinned to a text position; this one sits above the cursor and shows its line and column.",
  section: "Widgets & view zones",
  tags: ['addContentWidget', 'layoutContentWidget', 'IContentWidget', 'ContentWidgetPositionPreference', 'onDidChangeCursorPosition'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
