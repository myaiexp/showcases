// blockly example: Workspace Backpack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Workspace Backpack",
  summary: "A backpack icon holds copies of blocks. Right-click a block and choose Copy to Backpack, then open the backpack and drag blocks back out. The card fills it from code.",
  section: "Workspace Plugins",
  tags: ["@blockly/workspace-backpack","Backpack","addBlock","getCount","empty","contextMenu"],
  docs: [
    "repo/packages/plugins/workspace-backpack/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
