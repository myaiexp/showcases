// opentype-js example: Add a ligature
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Add a ligature",
  summary:
    "substitution.add('liga', ...) teaches a parsed Fira Sans new ligatures (ae, oe, ss, th) and Font.getPath then draws them, no other code involved.",
  section: "Substitution",
  tags: ["Substitution.add","Substitution.addLigature","liga","Font.getPath"],
  docs: ["repo/README.md","repo/src/substitution.mjs","repo/src/font.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
