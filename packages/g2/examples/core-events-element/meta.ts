// g2 example: Listening to element events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Listening to element events",
  summary:
    'Bars that report the datum you click. chart.on accepts element:click for every mark and interval:click for one type, and the event carries the data under e.data.data.',
  section: "Core Concepts",
  tags: ['on', 'element:click', 'interval:click', 'plot:click', 'emit'],
  docs: [
    'repo/site/docs/manual/core/event.en.md',
    'repo/site/docs/manual/api/index.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
