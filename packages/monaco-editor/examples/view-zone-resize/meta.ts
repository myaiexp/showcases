// monaco-editor example: Resizing a view zone
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Resizing a view zone",
  summary: "Changing a zone's heightInPx and calling layoutZone makes the text below slide up and down; the slider drives it.",
  section: "Widgets & view zones",
  tags: ['layoutZone', 'heightInPx', 'heightInLines', 'changeViewZones', 'onDomNodeTop'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
