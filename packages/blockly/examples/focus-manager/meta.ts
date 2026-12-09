// blockly example: The Focus Manager
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The Focus Manager",
  summary: "The focus manager tracks which block, field or toolbox item has focus. The panel reads it live and the buttons move focus with focusNode and focusTree.",
  section: "Keyboard & Focus",
  tags: ["getFocusManager","getFocusedNode","getFocusedTree","focusNode","focusTree","getPreviouslyFocusedNode"],
  docs: [
    "repo/packages/docs/docs/guides/configure/focus.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
