// monaco-editor example: Hover from a JSON schema
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hover from a JSON schema',
  summary: 'Hovering a key shows the title, description or Markdown description its schema gives it.',
  section: 'JSON, CSS & HTML',
  tags: ['monaco.json.jsonDefaults', 'description', 'markdownDescription', 'editor.action.showHover'],
  docs: ['repo/src/languages/features/json/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
