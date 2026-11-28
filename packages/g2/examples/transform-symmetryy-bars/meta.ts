// g2 example: symmetryY: centred bars
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "symmetryY: centred bars",
  summary:
    'Plain bars drawn symmetric about the axis instead of from a baseline: stackY puts them in one column and symmetryY centres it, in a transposed coordinate.',
  section: "Transform",
  tags: ['symmetryY', 'stackY', 'transpose', 'padding'],
  docs: [
    'repo/site/docs/manual/core/transform/symmetryY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
