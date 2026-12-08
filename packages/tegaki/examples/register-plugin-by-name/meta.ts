// tegaki example: Plugins by Registered Name
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugins by Registered Name',
  summary:
    'After registerPlugin(glowPlugin, taperPlugin, strokeGradientPlugin) a plugins list can be plain data, \'taper\' or [\'glow\', { radius }]; a slider changes the glow\'s options in the second engine.',
  section: 'Vanilla engine',
  tags: ['TegakiEngine.registerPlugin', 'plugins', 'glow', 'taper', 'strokeGradient'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
