// tsparticles example: How long confetti lives: ticks and decay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'How long confetti lives: ticks and decay',
  summary:
    'Red pieces get 60 ticks and lose a fifth of their speed each tick, so they pop and vanish; blue pieces get 400 ticks and keep 95 percent, so they fly high and linger.',
  section: 'Bundles',
  tags: ['ticks', 'decay'],
  docs: ['repo/bundles/confetti/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
