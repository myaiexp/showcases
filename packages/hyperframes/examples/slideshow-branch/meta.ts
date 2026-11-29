// hyperframes example: A hotspot that opens a branch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A hotspot that opens a branch',
  summary:
    'The deck’s main line has three slides; the market slide carries a hotspot whose target is a slideSequences entry, a detail slide that Next never reaches. Clicking it enters the branch, and Back returns to the exact slide that held the hotspot, as the slideshow guide describes for optional detail.',
  section: 'Slideshow',
  tags: ['hyperframes-slideshow', 'hotspots', 'slideSequences', 'enterBranch', 'back', 'notes'],
  docs: ['repo/docs/guides/slideshow.mdx', 'repo/docs/concepts/compositions.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
