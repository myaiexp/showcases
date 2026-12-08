// monaco-editor example: A hover provider with Markdown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A hover provider with Markdown',
  summary: 'Hovering a duration or a known word shows Markdown contents from registerHoverProvider, anchored on the exact range under the pointer.',
  section: 'Language providers',
  tags: ['monaco.languages.registerHoverProvider', 'Hover', 'IMarkdownString', 'editor.action.showHover', 'getWordAtPosition'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
