// hyperframes example: d3 driven by the timeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'd3 driven by the timeline',
  summary:
    'A radial bar chart whose 48 bars follow three travelling waves, redrawn by d3 from a single time value that a GSAP proxy tween advances. The d3 adapter only waits for transitions to end through window.__hfD3 and never seeks them, so a chart that must scrub is a pure function of t drawn on every update.',
  section: 'Frame adapters',
  tags: ['d3.arc', 'd3.scaleRadial', 'window.__hfD3', 'onUpdate', 'proxy tween', 'window.__timelines'],
  docs: [
    'repo/packages/core/src/runtime/adapters/d3.ts',
    'repo/packages/core/src/runtime/adapters/_readiness.ts',
    'repo/docs/concepts/determinism.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
