// tegaki example: Devanagari Conjuncts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Devanagari Conjuncts',
  summary:
    'Devanagari letters reorder and fuse into conjuncts and matras, which the harfbuzz shaper resolves and the shirorekha headline is drawn as one line across the word; the Tillana bundle runs once shaped and once with shaper false.',
  section: 'Shaping and scripts',
  tags: ['tillana', 'Devanagari', 'shaper', 'shaper false', 'shirorekha'],
  docs: [
    'repo/packages/website/src/content/docs/guides/shaping.mdx',
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/renderer/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
