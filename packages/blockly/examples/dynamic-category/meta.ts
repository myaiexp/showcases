// blockly example: Dynamic Category
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Dynamic Category",
  summary: "The Sensors category is filled by a function registered with registerToolboxCategoryCallback. It builds one block per variable in the workspace, so it changes as variables are added.",
  section: "Toolbox",
  tags: ["custom","registerToolboxCategoryCallback","getAllVariables","createVariable"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/dynamic.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
