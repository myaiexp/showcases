// blockly example: Toolbox Search
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Toolbox Search",
  summary: "A search item in the toolbox lets users type a word and see matching blocks from all categories in its flyout. Ctrl+B jumps to the search box. The plugin registers its own item kind.",
  section: "Toolbox Plugins",
  tags: ["@blockly/toolbox-search","kind: 'search'","toolbox","startSearch"],
  docs: [
    "repo/packages/plugins/toolbox-search/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
