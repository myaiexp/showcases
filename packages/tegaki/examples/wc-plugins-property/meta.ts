// tegaki example: Plugins Property
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugins Property',
  summary:
    'The plugins property takes plugin objects, which an attribute cannot hold, and takes precedence over the plugins attribute; a toggle sets and clears it to show the attribute underneath.',
  section: 'Web component',
  tags: ['tegaki-renderer', 'plugins property', 'strokeGradientPlugin', 'glowPlugin'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/web-components.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
