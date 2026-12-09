// blockly example: Change a Built-in Menu Item
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Change a Built-in Menu Item",
  summary: "The built-in Delete and Duplicate templates are edited in place: Duplicate gets new text and Delete is hidden, but only for this workspace. Both are restored when the example closes.",
  section: "Context Menus",
  tags: ["registry.getItem","blockDuplicate","blockDelete","displayText","preconditionFn"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
