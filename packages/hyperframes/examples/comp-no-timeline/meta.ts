// hyperframes example: A static nested composition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A static nested composition",
  summary:
    "The brand lockup in the corner is a nested composition that never registers a timeline, so it carries data-no-timeline and the runtime does not wait for one. The parent still animates the host element like any other element.",
  section: "Compositions",
  tags: ["data-no-timeline", "data-composition-id", "nested composition", "missing_data_no_timeline"],
  docs: ["repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
