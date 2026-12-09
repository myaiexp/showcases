// blockly example: Scrollbar Directions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Scrollbar Directions",
  summary: "Choose which scrollbars the workspace has and whether dragging or the wheel moves it. Each preset is a different move object passed to inject.",
  section: "Workspace",
  tags: ["move.scrollbars","move.drag","move.wheel","scroll"],
  docs: [
    "repo/packages/docs/docs/guides/configure/move.mdx",
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
