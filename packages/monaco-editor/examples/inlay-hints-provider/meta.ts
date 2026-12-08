// monaco-editor example: Inlay hints from a provider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inlay hints from a provider',
  summary: 'An inlay hints provider draws parameter names before call arguments and type labels after let declarations.',
  section: 'Language providers',
  tags: ['monaco.languages.registerInlayHintsProvider', 'InlayHint', 'InlayHintKind', 'inlayHints'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
