// tegaki example: Plugins Attribute
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugins Attribute',
  summary:
    'Once glow, taper and strokeGradient are registered, the plugins attribute names them as spaced words or as a JSON array with [name, options] pairs, so plugin choices live in plain markup.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'plugins attribute', 'registerPlugin', 'glow', 'taper', 'strokeGradient'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
