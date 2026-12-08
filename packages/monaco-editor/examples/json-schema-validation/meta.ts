// monaco-editor example: JSON schema validation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JSON schema validation',
  summary: 'An inline schema on the example domain flags a short name, an out-of-range port, a value outside the enum and an extra key; a select changes the severity.',
  section: 'JSON, CSS & HTML',
  tags: ['monaco.json.jsonDefaults', 'setDiagnosticsOptions', 'schemas', 'fileMatch', 'schemaValidation'],
  docs: ['repo/src/languages/features/json/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
