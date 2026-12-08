// monaco-editor example: Switching TypeScript features off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Switching TypeScript features off',
  summary: 'setModeConfiguration turns single built-in providers (diagnostics, hovers, completions, inlay hints) off while the rest of the service keeps running.',
  section: 'TypeScript & JavaScript',
  tags: ['setModeConfiguration', 'ModeConfiguration', 'hovers', 'diagnostics'],
  docs: ['repo/src/languages/features/typescript/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
