// blockly example: Menu Order and Separators
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Menu Order and Separators",
  summary: "Built-in items have weights 1, 2, 3 and up; higher weights sink lower. Three custom items are placed at different weights and a separator template sits between two of them.",
  section: "Context Menus",
  tags: ["weight","separator: true","scopeType","ScopeType.BLOCK","id"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx",
    "repo/packages/docs/docs/codelabs/context-menu-option/weight-and-id.mdx",
    "repo/packages/docs/docs/codelabs/context-menu-option/separators.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
