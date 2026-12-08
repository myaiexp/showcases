// tegaki example: Bengali Script
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bengali Script',
  summary:
    'Bengali conjuncts and vowel signs need the harfbuzz shaper to form, and the matra headline is drawn across the word after its letters; the Atma bundle is written shaped and with shaper false for comparison.',
  section: 'Shaping and scripts',
  tags: ['atma', 'Bengali', 'shaper', 'shaper false', 'headline'],
  docs: [
    'repo/packages/website/src/content/docs/guides/shaping.mdx',
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/renderer/src/lib/timeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
