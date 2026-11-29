// mosaic-vgplot example: Param.array as a plot domain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Param.array as a plot domain",
  summary:
    "Param.array wraps two Params in one array-valued Param. Two sliders move its ends, and xDomain follows the array as the viewport.",
  section: "Core: Params",
  tags: ["Param.array", "Param.value", "xDomain", "slider"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/param.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
