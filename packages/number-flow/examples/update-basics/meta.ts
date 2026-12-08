// number-flow example: Update Basics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Update Basics',
  summary:
    "A single number-flow created in code and driven with flow.update(n) from buttons (add one, add ten, double, random); the first call sets 128 and every later call spins the changed digits.",
  section: 'Basic usage',
  tags: ['update', 'number-flow'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
