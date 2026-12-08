// tegaki example: Style Line Height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style Line Height',
  summary:
    'line-height normal gives the font\'s own line spacing (the docs say Tangerine sets lines 1em apart and Amiri 1.76em) while a fixed 1.5 is the same for every font; two panes wrap the same text both ways, on a font chosen by a select.',
  section: 'Styling',
  tags: ['line-height', 'normal', 'Tangerine', 'Amiri'],
  docs: [
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
