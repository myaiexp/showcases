// tegaki example: Korean Hangul
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Korean Hangul',
  summary:
    'The Nanum Pen Script bundle writes Hangul syllables from its generated set, composed from jamo strokes; a select switches phrases made only of syllables the bundle has.',
  section: 'Shaping and scripts',
  tags: ['nanum-pen-script', 'Korean', 'Hangul'],
  docs: [
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
