// monaco-editor example: Custom links and a link opener
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom links and a link opener',
  summary: 'A link provider turns T-42 into a ticket link, and a link opener handles the ticket scheme in the page instead of navigating.',
  section: 'Language providers',
  tags: ['monaco.languages.registerLinkProvider', 'monaco.editor.registerLinkOpener', 'ILink', 'links'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
