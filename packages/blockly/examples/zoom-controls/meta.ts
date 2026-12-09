// blockly example: Zoom Controls and Wheel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom Controls and Wheel",
  summary: "A workspace with zoom buttons, wheel zoom and pinch enabled. Use the buttons or wheel, or the bar below to zoom in code and read the live scale.",
  section: "Workspace",
  tags: ["zoom.controls","zoom.wheel","zoom.pinch","zoomCenter","VIEWPORT_CHANGE"],
  docs: [
    "repo/packages/docs/docs/guides/configure/zoom.mdx",
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
