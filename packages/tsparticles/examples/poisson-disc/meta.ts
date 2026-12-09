// tsparticles example: Poisson disc spacing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Poisson disc spacing",
  summary:
    "The poisson plugin places the starting particles with a minimum distance between each pair, so they spread evenly with no clumps or gaps.",
  section: "Plugins",
  tags: ["poisson.enable", "poisson.radius", "poisson.retries"],
  docs: ["repo/markdown/Options/Plugins/Poisson.md", "repo/plugins/poisson/README.md"],
  provenance: 'pure',
  added: '2026-12-09',
});
