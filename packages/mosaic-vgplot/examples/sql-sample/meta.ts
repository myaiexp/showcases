// mosaic-vgplot example: Query: sample
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: sample",
  summary:
    "sample() draws random rows, either a fixed number or a fraction, with reservoir, bernoulli or system sampling. Each result here is a scatterplot of a different sample of the 231,083 flights.",
  section: "SQL: Queries",
  tags: ["Query", "sample", "reservoir", "bernoulli", "dot"],
  docs: [
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
