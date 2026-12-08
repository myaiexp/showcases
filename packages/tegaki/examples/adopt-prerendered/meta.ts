// tegaki example: Adopt Pre-rendered DOM
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Adopt Pre-rendered DOM',
  summary:
    'TegakiEngine.renderElements builds the engine\'s element tree through your own createElement, as a server would; the engine is then started with adopt true on that DOM instead of building its own.',
  section: 'Vanilla engine',
  tags: ['TegakiEngine.renderElements', 'adopt', 'SSR'],
  docs: [
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
