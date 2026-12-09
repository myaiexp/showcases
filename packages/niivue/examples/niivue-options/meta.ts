// niivue example: Constructor Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Constructor Options',
  summary:
    'Pass an options object to new Niivue to set the look before anything loads: background, crosshair colour and width, a 3D crosshair, a colorbar and an orientation cube. Every option is also a live property on nv.opts.',
  section: 'Getting Started',
  tags: ['Niivue', 'NVConfigOptions', 'backColor', 'crosshairColor', 'crosshairWidth', 'show3Dcrosshair', 'isColorbar', 'setCrosshairColor'],
  docs: ['repo/packages/docs/docs/index.mdx', 'repo/packages/docs/docs/options.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
