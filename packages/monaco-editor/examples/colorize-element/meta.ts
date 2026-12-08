// monaco-editor example: Colorize elements
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colorize elements',
  summary: 'Five plain pre blocks, each with a data-lang attribute holding a language id or a MIME type. colorizeElement replaces their text with highlighted spans in place, one block after another.',
  section: 'Colorize',
  tags: ['monaco.editor.colorizeElement', 'data-lang', 'IColorizerElementOptions'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
