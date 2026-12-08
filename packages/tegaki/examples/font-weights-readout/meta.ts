// tegaki example: Bundle Weights Readout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bundle Weights Readout',
  summary:
    'bundleWeights, matchFontWeight and bundleForWeight on a one-face bundle (Caveat) and on a two-weight bundle built with createBundle and a faces entry; a slider moves the wanted weight and the readout shows which face CSS matching picks.',
  section: 'Fonts',
  tags: ['bundleWeights', 'matchFontWeight', 'bundleForWeight', 'createBundle', 'faces'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/createBundle.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
