// blockly example: Category CSS Classes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Category CSS Classes",
  summary: "Each category row gets a custom class through cssConfig, which the stylesheet uses for its own colour. The default class is kept so Blockly keeps its layout rules.",
  section: "Toolbox",
  tags: ["cssConfig.row","blocklyToolboxCategory","blocklyToolboxSelected"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/appearance.mdx",
    "repo/packages/docs/docs/codelabs/css/categories.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
