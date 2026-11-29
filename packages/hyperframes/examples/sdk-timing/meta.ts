// hyperframes example: Move a clip in time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Move a clip in time',
  summary:
    'setTiming(id, { start, duration }) rewrites a clip’s window: the sliders move the NEW badge’s data-start and data-duration, and the replayed film shows it only inside that window, because the runtime hides a clip outside its time.',
  section: 'SDK',
  tags: ['setTiming', 'data-start', 'data-duration', 'serialize'],
  docs: ['repo/docs/sdk/guides/timing-and-animation.mdx', 'repo/docs/concepts/data-attributes.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
