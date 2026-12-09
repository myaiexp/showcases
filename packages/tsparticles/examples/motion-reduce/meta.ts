// tsparticles example: Motion: reduced motion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Motion: reduced motion",
  summary:
    "The motion plugin watches the reduced-motion setting; when it is on, particle speeds are divided by reduce.factor, or the animation stops with disable.",
  section: "Plugins",
  tags: ["motion.reduce.factor", "motion.reduce.value", "motion.disable"],
  docs: ["repo/markdown/Options/Plugins/Motion.md", "repo/plugins/motion/README.md", "repo/markdown/Options/Motion.md"],
  provenance: 'pure',
  added: '2026-12-09',
});
