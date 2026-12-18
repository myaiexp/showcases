// party-js example: Sign-up celebration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sign-up celebration',
  summary:
    'Submitting the form fires confetti from the pane’s two bottom corners, given as points in page coordinates, angled towards each other with a narrow spread. The page awaits both effects’ finished promises before it resets the form, and shows what they resolved with.',
  section: 'Highlights',
  tags: ['confetti', 'EffectTarget point', 'angle', 'spread', 'startVelocity', 'count', 'finished', 'EffectResult'],
  docs: [
    'repo/docs/src/content/docs/quickstart.mdx',
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/src/effects/confetti.ts',
    'repo/src/effects/target.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
