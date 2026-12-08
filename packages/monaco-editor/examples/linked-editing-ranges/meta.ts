// monaco-editor example: Linked editing of tag names
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Linked editing of tag names',
  summary: 'With linkedEditing on and a provider that pairs <tag> with </tag>, typing in one tag name changes the other.',
  section: 'Language providers',
  tags: ['monaco.languages.registerLinkedEditingRangeProvider', 'LinkedEditingRanges', 'linkedEditing'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
