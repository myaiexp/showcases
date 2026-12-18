// hyperframes example: Logo drawn stroke by stroke
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Logo drawn stroke by stroke',
  summary:
    'An inline SVG mark is traced line by line (each path’s stroke-dashoffset tweened from its own length to 0), its orange fill pops in, and the wordmark rises letter by letter. Scripts may build DOM before the timeline is registered, as the letters are split here, because the runtime only seeks once window.__timelines holds the finished timeline.',
  section: 'Highlights',
  tags: ['svg', 'strokeDashoffset', 'getTotalLength', 'stagger', 'fromTo', 'window.__timelines'],
  docs: [
    'repo/docs/guides/gsap-animation.mdx',
    'repo/docs/reference/html-schema.mdx',
    'repo/docs/concepts/compositions.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
