// blockly example: XML Toolbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "XML Toolbox",
  summary: "The older toolbox format: an XML string with categories, a separator, a preset field and a gap. It produces the same toolbox as the JSON form.",
  section: "Toolbox",
  tags: ["toolbox: XML string","xml","category","sep"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/toolbox.mdx",
    "repo/packages/docs/docs/guides/configure/toolboxes/category.mdx",
    "repo/packages/docs/docs/guides/configure/toolboxes/flyout.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
