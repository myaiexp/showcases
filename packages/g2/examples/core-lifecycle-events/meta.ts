// g2 example: Chart lifecycle events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Chart lifecycle events",
  summary:
    'A chart whose lifecycle events are logged as they fire: before and after render, paint, data change and size change. The buttons trigger render, changeData and changeSize.',
  section: "Core Concepts",
  tags: ['ChartEvent', 'on', 'BEFORE_RENDER', 'AFTER_RENDER', 'AFTER_PAINT', 'changeData', 'changeSize'],
  docs: [
    'repo/site/docs/manual/core/chart/chart-lifecycle.en.md',
    'repo/site/docs/manual/core/event.en.md',
    'repo/site/docs/manual/api/index.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
