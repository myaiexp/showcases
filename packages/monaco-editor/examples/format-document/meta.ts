// monaco-editor example: Format document action
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Format document action",
  summary: "Running editor.action.formatDocument through getAction reformats a JSON model with the built-in formatter.",
  section: "Actions & commands",
  tags: ['getAction', 'editor.action.formatDocument', 'editor.action.formatSelection', 'run'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
