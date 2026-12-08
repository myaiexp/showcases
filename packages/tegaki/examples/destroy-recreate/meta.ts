// tegaki example: Destroy and Recreate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Destroy and Recreate',
  summary:
    'engine.destroy() removes the engine\'s canvas, text and observers but leaves the container; the same container then hosts a fresh engine, and a readout counts the canvases inside it.',
  section: 'Vanilla engine',
  tags: ['engine.destroy', 'TegakiEngine', 'cleanup'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
