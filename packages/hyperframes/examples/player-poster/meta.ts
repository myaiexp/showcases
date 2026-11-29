// hyperframes example: Poster before the first play
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Poster before the first play',
  summary:
    'The poster attribute takes an image URL shown until the film first plays; here it is a title card painted on a canvas and passed as a data: URL. Without autoplay the reader sees the poster, and pressing play replaces it with the composition.',
  section: 'Player',
  tags: ['poster', 'autoplay', 'canvas.toDataURL'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
