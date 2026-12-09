// blockly example: Swap the Toolbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Swap the Toolbox",
  summary: "Switch between a beginner and an advanced toolbox with one updateToolbox call. Both keep the category layout, as the call requires.",
  section: "Toolbox",
  tags: ["updateToolbox","categoryToolbox"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/modify.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
