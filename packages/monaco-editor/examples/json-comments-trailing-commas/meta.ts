// monaco-editor example: Comments and trailing commas in JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Comments and trailing commas in JSON',
  summary: 'Two selects set the severity of comments and trailing commas in the JSON diagnostics, from error down to ignore.',
  section: 'JSON, CSS & HTML',
  tags: ['monaco.json.jsonDefaults', 'comments', 'trailingCommas', 'SeverityLevel', 'DiagnosticsOptions'],
  docs: ['repo/src/languages/features/json/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
