// g2 example: selectX: name lines at their end
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "selectX: name lines at their end",
  summary:
    'Each index line labelled at its last point. selectX picks one row per series by the x channel, and the selector last takes the latest date.',
  section: "Transform",
  tags: ['selectX', 'selector', 'last', 'text'],
  docs: [
    'repo/site/docs/manual/core/transform/selectX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
