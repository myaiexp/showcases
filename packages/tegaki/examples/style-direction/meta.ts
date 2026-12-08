// tegaki example: Style Text Direction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style Text Direction',
  summary:
    'The direction option sets the container\'s CSS direction; the same Hebrew text is written in an ltr pane and an rtl pane, where it starts at the right edge and runs leftwards, and a select flips the lower one.',
  section: 'Styling',
  tags: ['direction', 'rtl', 'ltr', 'Hebrew', 'suez-one'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
    'repo/packages/renderer/src/lib/bidi.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
