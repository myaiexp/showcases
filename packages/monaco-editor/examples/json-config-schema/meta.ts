// monaco-editor example: JSON with a schema
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JSON with a schema',
  summary: 'A server config checked by the JSON worker against an inline JSON Schema: a port out of range and a path without a slash are flagged, completions offer the allowed keys and values, and hovers show each key\'s description.',
  section: 'Highlights',
  tags: ['monaco.json.jsonDefaults', 'setDiagnosticsOptions', 'schemas', 'fileMatch', 'getModelMarkers', 'onDidChangeMarkers'],
  docs: ['repo/src/languages/features/json/register.ts', 'repo/src/vs/monaco.d.ts', 'repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
