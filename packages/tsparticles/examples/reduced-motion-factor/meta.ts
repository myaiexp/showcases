// tsparticles example: Reduced motion factor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reduced motion factor',
  summary:
    'The motion option reads the prefers-reduced-motion media query and, when it matches, divides the speed by reduce.factor. The caption says whether it matches on this device.',
  section: 'Root Options',
  tags: ['motion', 'motion.reduce', 'motion.disable', 'prefers-reduced-motion'],
  docs: ['repo/markdown/Options/Motion.md', 'repo/markdown/Options/Plugins/Motion.md', 'repo/plugins/motion/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
