// crashcat example: 2D Movement with Degrees of Freedom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "2D Movement with Degrees of Freedom",
  summary:
    "A pile of shapes falls in a slot while every body is limited to x, y translation and z rotation with dof(); kicks along z do nothing.",
  section: "Rigid Bodies",
  tags: ["dof", "allowedDegreesOfFreedom"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/dof.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
