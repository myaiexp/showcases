// hyperframes example: Bar chart race
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bar chart race',
  summary:
    'Six projects over four years in one paused GSAP timeline: per year, each bar scales, its label rides the bar end, its value counts up through an onUpdate, and rows slide to their new rank. Every tween is a fromTo at an explicit position, so seeking backwards or jumping anywhere shows the right ranks, which is the seek contract HyperFrames renders by.',
  section: 'Highlights',
  tags: ['gsap.timeline', 'fromTo', 'position parameter', 'onUpdate', 'set', 'window.__timelines'],
  docs: [
    'repo/docs/guides/gsap-animation.mdx',
    'repo/docs/concepts/determinism.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
