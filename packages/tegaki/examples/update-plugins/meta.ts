// tegaki example: Update the Plugins
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Update the Plugins',
  summary:
    'engine.update({ plugins }) changes how a live engine paints its ink: no plugins, a taper, a glow, or a stroke gradient with a glow, swapped from a select without touching the text or the clock.',
  section: 'Vanilla engine',
  tags: ['engine.update', 'plugins', 'glowPlugin', 'taperPlugin', 'strokeGradientPlugin'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
