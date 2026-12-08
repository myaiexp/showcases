// tegaki example: Pause and Resume with Playing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pause and Resume with Playing',
  summary:
    'time.playing false holds an uncontrolled engine where it is and true resumes it from the same stroke; a toggle sends the option with engine.update, and the card pauses and resumes itself on a timer.',
  section: 'Time control',
  tags: ['time', 'playing', 'uncontrolled', 'isPlaying'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
