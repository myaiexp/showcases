// monaco-editor example: Several JSON schemas by file name
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Several JSON schemas by file name',
  summary: 'Two schemas with fileMatch globs apply to package.json and palette.json models respectively, each validating only its own file.',
  section: 'JSON, CSS & HTML',
  tags: ['monaco.json.jsonDefaults', 'schemas', 'fileMatch', 'uri'],
  docs: ['repo/src/languages/features/json/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
