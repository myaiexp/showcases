// hyperframes example: Launch teaser with shader transitions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Launch teaser with shader transitions',
  summary:
    'A nine-second launch film in one composition: a kinetic headline over a drifting grid, three feature cards that spring up, and a logo lockup. HyperShader.init() lays a domain-warp and a light-leak WebGL transition over the same GSAP timeline, so dragging the scrubber lands mid-warp as reliably as playing does.',
  section: 'Highlights',
  tags: ['HyperShader.init', 'domain-warp', 'light-leak', 'gsap.timeline', 'window.__timelines', 'data-start', 'data-duration', 'stagger'],
  docs: [
    'repo/docs/packages/shader-transitions.mdx',
    'repo/packages/shader-transitions/README.md',
    'repo/docs/guides/claude-design-hyperframes.md',
    'repo/docs/reference/html-schema.mdx',
    'repo/docs/guides/gsap-animation.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
