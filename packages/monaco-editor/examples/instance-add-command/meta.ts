// monaco-editor example: editor.addCommand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "editor.addCommand",
  summary: "editor.addCommand binds a keybinding to a function for one editor, optionally only while a context key holds.",
  section: "Actions & commands",
  tags: ['addCommand', 'KeyMod', 'KeyCode', 'createContextKey', 'trigger'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
