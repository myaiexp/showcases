// hyperframes example: three.js on hf-seek
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'three.js on hf-seek',
  summary:
    'A torus knot and three moons are posed from the seek time and drawn only in the hf-seek listener, never from a render loop. The Three.js adapter publishes window.__hfThreeTime, dispatches hf-seek on every seek and lets the listener hold the frame with waitUntil(), which is what makes a WebGL scene seekable.',
  section: 'Frame adapters',
  tags: ['hf-seek', 'window.__hfThreeTime', 'waitUntil', 'three.js', 'WebGLRenderer', 'data-no-timeline'],
  docs: [
    'repo/packages/core/src/runtime/adapters/three.ts',
    'repo/packages/core/src/runtime/adapters/seek-dispatch.ts',
    'repo/docs/guides/path-tracing.mdx',
    'repo/docs/concepts/determinism.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
