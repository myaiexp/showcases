// hyperframes example: 3D product turntable with titles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: '3D product turntable with titles',
  summary:
    'A watch modelled from three.js primitives rises onto a plinth and swings to show its face while GSAP titles arrive beside it. The 3D half has no clock of its own: the runtime fires hf-seek with the time on every seek and the scene is posed and drawn from that number, so it scrubs, loops and renders in step with the GSAP timeline.',
  section: 'Highlights',
  tags: ['three.js', 'hf-seek', '__hfThreeTime', 'waitUntil', 'gsap.timeline', 'frame adapter'],
  docs: [
    'repo/docs/guides/path-tracing.mdx',
    'repo/packages/core/src/runtime/adapters/seek-dispatch.ts',
    'repo/packages/core/src/runtime/adapters/three.ts',
    'repo/docs/concepts/frame-adapters.mdx',
    'repo/docs/concepts/determinism.mdx',
    'repo/docs/guides/gsap-animation.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
