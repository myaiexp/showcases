// monaco-editor example: Find all references
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Find all references',
  summary: 'A reference provider lists every whole-word match of the name under the cursor in a peek view.',
  section: 'Language providers',
  tags: ['monaco.languages.registerReferenceProvider', 'ReferenceProvider', 'editor.action.referenceSearch.trigger'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
