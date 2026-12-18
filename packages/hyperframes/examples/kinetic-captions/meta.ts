// hyperframes example: Karaoke captions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Karaoke captions',
  summary:
    'Caption words arrive as data (text and a start second each, as a transcript gives them); the script turns each into a span and two tweens at that second, so the word lights up and settles. The two caption lines are clips, the second starting where the first ends (data-start="line-1"), the wrapper carries the caption-root attributes core.md asks for, and three blurred colour fields drift behind for the whole film.',
  section: 'Highlights',
  tags: ['data-start', 'relative timing', 'fromTo', 'position parameter', 'class="clip"', 'data-timeline-role', 'data-caption-root'],
  docs: [
    'repo/docs/concepts/data-attributes.mdx',
    'repo/docs/guides/gsap-animation.mdx',
    'repo/packages/core/docs/core.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
