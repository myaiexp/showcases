// monaco-editor example: Content widget position preferences
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Content widget position preferences",
  summary: "The preference list decides whether a content widget goes ABOVE, BELOW or EXACT at its position, and falls back along the list when there is no room.",
  section: "Widgets & view zones",
  tags: ['IContentWidgetPosition', 'ContentWidgetPositionPreference', 'EXACT', 'ABOVE', 'BELOW', 'layoutContentWidget'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
