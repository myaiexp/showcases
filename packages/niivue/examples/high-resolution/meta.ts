// niivue example: High-Resolution Canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'High-Resolution Canvas',
  summary:
    'setHighResolutionCapable(true) lets the WebGL canvas use the screen\'s full pixel density, so lines and text stay sharp on high-DPI displays. false renders at one pixel per CSS pixel; a number forces that pixel ratio.',
  section: 'WebGL',
  tags: ['setHighResolutionCapable', 'forceDevicePixelRatio'],
  docs: ['repo/packages/docs/docs/options.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
