// monaco-editor example: Document symbols and the quick outline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Document symbols and the quick outline',
  summary: 'A document symbol provider returns chapters with nested dishes, which the quick outline lists as a navigable tree.',
  section: 'Language providers',
  tags: ['monaco.languages.registerDocumentSymbolProvider', 'DocumentSymbol', 'SymbolKind', 'editor.action.quickOutline'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
