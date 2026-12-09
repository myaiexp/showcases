// blockly example: Menu Item Driven by App State
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Menu Item Driven by App State",
  summary: "The \"Deploy program\" item is enabled or disabled by a flag in the application, here a \"Tests passing\" switch. The precondition runs each time the menu opens.",
  section: "Context Menus",
  tags: ["preconditionFn","enabled","disabled","external state"],
  docs: [
    "repo/packages/docs/docs/guides/configure/context-menus.mdx",
    "repo/packages/docs/docs/codelabs/context-menu-option/precondition-external-state.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
