// opentype-js example: Weight slider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Weight slider",
  summary:
    "A wght slider drives the variation render option of Font.getPath, so one variable font runs from ExtraLight to ExtraBold with every value between.",
  section: "Variation",
  tags: ["variation","Font.getPath","fvar","wght"],
  docs: ["repo/README.md","repo/src/font.mjs","repo/src/variation.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
