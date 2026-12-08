// tegaki example: Scrub Controlled Time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scrub Controlled Time',
  summary:
    'Passing a number as time puts the engine in controlled mode: a slider sets the second to draw with engine.update({ time }), so the writing runs forwards and backwards under the thumb, and onChangeTimeline sizes the slider to the timeline’s totalDuration.',
  section: 'Time control',
  tags: ['time', 'controlled', 'engine.update', 'onChangeTimeline', 'engine.duration'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
