// monaco-editor example: addAction with keybinding and menu entry
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "addAction with keybinding and menu entry",
  summary: "editor.addAction registers a named action with a keybinding and a context-menu entry; this one upper-cases the selection.",
  section: "Actions & commands",
  tags: ['addAction', 'IActionDescriptor', 'keybindings', 'contextMenuGroupId', 'getAction', 'KeyMod', 'KeyCode'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
