// tegaki example: Fonts by Registered Name
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fonts by Registered Name',
  summary:
    'TegakiEngine.registerBundle(bundle) files a font under its family name, so the three engines below are given only the strings \'Caveat\', \'Italianno\' and \'Parisienne\' for font instead of imported bundle objects.',
  section: 'Vanilla engine',
  tags: ['TegakiEngine.registerBundle', 'font', 'getBundle'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/bundle-registry.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
