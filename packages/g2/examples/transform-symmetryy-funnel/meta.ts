// g2 example: symmetryY: a funnel chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "symmetryY: a funnel chart",
  summary:
    'A conversion funnel of centred bars. symmetryY mirrors each stage around the axis, and the transposed coordinate turns the columns into rows.',
  section: "Transform",
  tags: ['symmetryY', 'stackY', 'transpose', 'funnel'],
  docs: [
    'repo/site/docs/manual/core/transform/symmetryY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
