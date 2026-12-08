// monaco-editor example: Mouse wheel zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mouse wheel zoom",
  summary: "With mouseWheelZoom on, Ctrl+wheel changes the font size; the card steps the same zoom with the editor.action.fontZoom actions.",
  section: "Editor options",
  tags: ['mouseWheelZoom', 'editor.action.fontZoomIn', 'editor.action.fontZoomOut', 'editor.action.fontZoomReset'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
