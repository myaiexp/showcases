// monaco-editor example: Completion from a JSON schema
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Completion from a JSON schema',
  summary: 'Ctrl+Space inside the braces lists the schema\'s properties, enum values and a snippet for a whole object.',
  section: 'JSON, CSS & HTML',
  tags: ['monaco.json.jsonDefaults', 'setDiagnosticsOptions', 'schemas', 'enum', 'defaultSnippets'],
  docs: ['repo/src/languages/features/json/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
