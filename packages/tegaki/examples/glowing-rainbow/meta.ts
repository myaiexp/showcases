// tegaki example: Glowing Rainbow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glowing Rainbow',
  summary:
    'The first plugin example of the vanilla guide: strokeGradientPlugin colours each stroke along its length with a rainbow and glowPlugin lights the ink with a cyan glow 0.1 em wide, passed as a plugins list to the TegakiEngine.',
  section: 'Getting started',
  tags: ['plugins', 'strokeGradientPlugin', 'glowPlugin'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
