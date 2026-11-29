// hyperframes example: Crossfading scenes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Crossfading scenes",
  summary:
    "Three full-frame scenes, each starting half a second before the last one ends (data-start=\"plan - 0.5\"). The overlap sits on alternating tracks and the timeline fades the incoming scene in, which is the crossfade pattern the docs describe.",
  section: "Compositions",
  tags: ["data-start=\"id - 0.5\"", "data-track-index", "opacity crossfade", "data-duration"],
  docs: ["repo/docs/concepts/data-attributes.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
