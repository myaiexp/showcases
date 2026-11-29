// party-js example: Reduced motion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reduced motion",
  summary:
    "Three buttons: the default skips the effect when the system asks for reduced motion, reducedMotion: \"play\" plays one effect anyway, and setDefaultReducedMotion(\"play\") is set and restored in the same tick.",
  section: "Quickstart",
  tags: ['confetti', 'reducedMotion', 'setDefaultReducedMotion'],
  docs: [
    'repo/docs/src/content/docs/quickstart.mdx',
    'repo/src/effects/motion.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
