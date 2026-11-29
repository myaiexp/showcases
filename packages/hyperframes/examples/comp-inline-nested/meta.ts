// hyperframes example: Inline nested composition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Inline nested composition",
  summary:
    "The dial is a nested composition written straight into the parent: a host element with its own data-composition-id, data-start, data-duration and size, and its own timeline registered under that id. No template and no data-composition-src; the parent never adds the child timeline to its own.",
  section: "Compositions",
  tags: ["data-composition-id", "nested composition", "inline", "window.__timelines", "data-width", "data-height"],
  docs: ["repo/docs/concepts/compositions.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
