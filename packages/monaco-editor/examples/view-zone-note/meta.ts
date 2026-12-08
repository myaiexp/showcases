// monaco-editor example: View zone between lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "View zone between lines",
  summary: "changeViewZones adds a DOM block between two lines that pushes the text down, here a review comment under a line of code.",
  section: "Widgets & view zones",
  tags: ['changeViewZones', 'addZone', 'IViewZone', 'afterLineNumber', 'heightInPx', 'domNode'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
