// tegaki example: A Signed Letter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Signed Letter',
  summary:
    'A note written in Caveat, then a signature in Parisienne that waits for it (paused, then restart on the note’s onComplete), loosened by variationPlugin’s Signature preset, tapered, underlined by annotatePlugin, and written by a fountain pen an overlay plugin draws at each stroke’s head.',
  section: 'Highlights',
  tags: ['overlay', 'bounds', 'frame.active', 'head', 'variationPlugin.presets', 'taperPlugin', 'annotatePlugin', 'onComplete', 'playing', 'seek'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
