// pretext showcase: a front page that reflows around what you drag
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Broadsheet',
  summary:
    'A newspaper front page set entirely by Pretext: a fitted, balanced headline, a rich-inline byline, and a story that flows through columns around a drop cap, an engraved moon and a pull quote. Drag the moon or the quotation and every column reflows on each pointer move, with the folio counting the lines and the milliseconds.',
  tags: [
    'prepareWithSegments',
    'layoutNextLineRange',
    'materializeLineRange',
    'measureLineStats',
    'walkLineRanges',
    'prepareRichInline',
    'layoutNextRichInlineLineRange',
    'materializeRichInlineLineRange',
    'soft hyphens',
  ],
  docs: ['repo/README.md'],
  added: '2026-12-19',
});
