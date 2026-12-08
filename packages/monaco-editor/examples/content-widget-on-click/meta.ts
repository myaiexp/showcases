// monaco-editor example: Content widget where you click
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Content widget where you click",
  summary: "onMouseDown reports the clicked text position and a content widget is moved there to show a small popover.",
  section: "Widgets & view zones",
  tags: ['onMouseDown', 'IContentWidget', 'layoutContentWidget', 'MouseTargetType', 'getTargetAtClientPoint'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
