// charming example: Emoji clover
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Emoji clover',
  summary:
    "A clover curve drawn in emoji on the terminal renderer's double mode, where every cell is two characters wide so wide characters line up. A rotating group turns the whole curve, and each point's stroke is a cell with an emoji and wide: true; the colours cycle along the curve over time.",
  section: 'Highlights',
  tags: ['cm.terminal', 'mode: "double"', 'wide', 'cm.group', 'rotate', 'cm.point'],
  docs: ['repo/docs/terminal.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
