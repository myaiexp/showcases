// mosaic-vgplot example: Selections in a spec
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Selections in a spec",
  summary:
    "A spec declares a crossfilter selection once, then each histogram names it in filterBy and in its intervalX interactor. The same linking as the JavaScript API, without any code.",
  section: "Spec",
  tags: ["parseSpec", "astToDOM", "Selection.crossfilter", "filterBy", "intervalX", "vconcat"],
  docs: [
    "repo/docs/api/spec/format.md",
    "repo/docs/spec/index.md",
    "repo/docs/api/core/selection.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
