// hyperframes example: One child file, three copies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "One child file, three copies",
  summary:
    "pulse.html is mounted three times, each host with its own data-start and its own colour in data-variable-values. Every copy runs its own script and timeline, so the three ripples start apart and keep their own colours.",
  section: "Compositions",
  tags: ["data-composition-src", "data-variable-values", "data-start", "__hyperframes.getVariables", "nested composition"],
  docs: ["repo/docs/concepts/compositions.mdx", "repo/docs/concepts/variables.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
