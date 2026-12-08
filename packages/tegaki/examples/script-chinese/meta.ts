// tegaki example: Simplified Chinese with a Fallback Font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Simplified Chinese with a Fallback Font',
  summary:
    'The LXGW WenKai bundle writes the Simplified Chinese characters it has strokes for; Cyrillic is outside its generated set, so it appears as plain text in whatever fallbackFont names, here a serif in the upper pane and a monospace below.',
  section: 'Shaping and scripts',
  tags: ['lxgw-wenkai', 'Chinese', 'fallbackFont'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/website/src/content/docs/getting-started.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
