// paper-js example: Text around a moon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text around a moon',
  summary:
    'Two justified columns of AreaText reflow every frame around a drifting moon: a circle above the text in its layer with Item#textWrap set to { offset, invert }, so the lines break around it, or only inside it.',
  section: 'Highlights',
  tags: ['AreaText', 'textWrap', 'columns', 'gutter', 'justification', 'lineHeight'],
  docs: [
    'repo/content/08-Reference/AreaText/class.txt',
    'repo/content/08-Reference/Item/class.txt',
    'repo/content/08-Reference/TextItem/class.txt',
    'repo/content/08-Reference/Color/class.txt',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
