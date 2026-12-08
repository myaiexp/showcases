// tegaki example: Element Engine Timing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Element Engine Timing',
  summary:
    'el.engine is the element\'s TegakiEngine, so engine.update({ timing }) retimes it directly; a slider sets timing.glyphGap, the pause between letters, and the readout shows the new duration.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'el.engine', 'engine.update', 'timing', 'glyphGap'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/timeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
