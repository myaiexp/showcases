// blockly example: Built-in Dynamic Categories
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Built-in Dynamic Categories",
  summary: "Blockly fills three categories itself: untyped variables, typed (dynamic) variables and functions. Their buttons create variables and functions.",
  section: "Toolbox",
  tags: ["VARIABLE","VARIABLE_DYNAMIC","PROCEDURE","custom"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/dynamic.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
