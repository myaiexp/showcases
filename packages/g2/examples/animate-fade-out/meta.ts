// g2 example: fadeOut exit animation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "fadeOut exit animation",
  summary:
    'Bars that leave by fading out. Every second pass removes some rows; the key channel tells G2 which bars are gone, and animate.exit with fadeOut plays on them.',
  section: "Animate",
  tags: ['animate', 'exit', 'fadeOut', 'key', 'duration'],
  docs: [
    'repo/site/docs/manual/core/animate/fadeOut.en.md',
    'repo/site/docs/manual/core/animate/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
