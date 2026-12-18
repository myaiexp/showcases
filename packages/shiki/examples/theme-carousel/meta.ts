// shiki example: Every theme, one snippet
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Every theme, one snippet',
  summary:
    'The same TypeScript function repainted in all 65 bundled themes, from Andromeeda to Vitesse, light and dark. The codeToHtml shorthand imports each theme the first time it is named and caches it, so nothing loads until it is shown.',
  section: 'Highlights',
  tags: ['codeToHtml', 'bundledThemesInfo', 'theme', 'displayName', 'type'],
  docs: ['repo/docs/themes.md', 'repo/docs/guide/shorthands.md', 'repo/docs/guide/install.md', 'repo/packages/types/src/themes.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
