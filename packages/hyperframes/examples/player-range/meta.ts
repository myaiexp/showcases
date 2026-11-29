// hyperframes example: Play a range of the film
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Play a range of the film',
  summary:
    'range-start="2" and range-end="4" make the player park on second three and loop seconds three and four only, holding the last frame before the end. The sliders set rangeStart and rangeEnd while it plays; drag rangeEnd past six seconds and the player cuts it to the film and fires rangeclamped.',
  section: 'Player',
  tags: ['range-start', 'range-end', 'rangeStart', 'rangeEnd', 'rangeclamped', 'loop'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
