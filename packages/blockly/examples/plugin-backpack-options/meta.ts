// blockly example: Backpack Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Backpack Options",
  summary: "The backpack is configured so it will not open while empty, switches to a \"filled\" picture once it holds something, and offers Copy All and Paste All entries on the workspace menu.",
  section: "Workspace Plugins",
  tags: ["@blockly/workspace-backpack","allowEmptyBackpackOpen","useFilledBackpackImage","contextMenu.copyAllToBackpack","pasteAllToBackpack"],
  docs: [
    "repo/packages/plugins/workspace-backpack/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
