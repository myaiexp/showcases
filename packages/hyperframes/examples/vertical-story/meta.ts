// hyperframes example: Vertical story for phones
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vertical story for phones',
  summary:
    'A 1080 × 1920 composition: the root declares the portrait frame with data-width and data-height (and the viewport meta matches), notifications drop in and push the earlier ones down, then a big number takes over as its own clip. The player is given the same width and height attributes, so it keeps the portrait aspect ratio.',
  section: 'Highlights',
  tags: ['data-width', 'data-height', 'width', 'height', 'portrait', 'class="clip"', 'back.out'],
  docs: [
    'repo/docs/reference/html-schema.mdx',
    'repo/docs/packages/player.mdx',
    'repo/docs/guides/claude-design-hyperframes.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
