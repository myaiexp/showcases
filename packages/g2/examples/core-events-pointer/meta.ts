// g2 example: Pointer events on elements
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pointer events on elements",
  summary:
    'Pointer events over the bars: element:pointerover and element:pointerout name the bar entered and left, and element:pointermove fires as the pointer travels across it.',
  section: "Core Concepts",
  tags: ['on', 'element:pointerover', 'element:pointerout', 'element:pointermove'],
  docs: [
    'repo/site/docs/manual/core/event.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
