// crashcat example: Why doesn't it fall?
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Why doesn't it fall?",
  summary:
    "Five boxes under world gravity: static, kinematic, gravityFactor 0 and a locked y translation each hold one up; only the free dynamic box falls.",
  section: "Common Mistakes",
  tags: ["MotionType", "gravityFactor", "dof", "allowedDegreesOfFreedom"],
  docs: ["repo/README.md", "repo/src/body/dof.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
