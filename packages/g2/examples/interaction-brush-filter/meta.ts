// g2 example: Brush to zoom, with a history to step back
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brush to zoom, with a history to step back',
  summary:
    'Brushing a region of a height and weight scatter re-renders the chart with only that region. Each selection is pushed onto a history, and Back re-emits the previous one as a brush:filter event.',
  section: 'Interaction',
  tags: ['brushFilter', 'brush:filter', 'ChartEvent.AFTER_RENDER', 'getScale', 'clip'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/brushFilter.en.md',
    'repo/site/docs/manual/core/interaction/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
