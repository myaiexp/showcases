// blockly example: Classes from a Block Definition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Classes from a Block Definition",
  summary: "A custom block names its own CSS class in its JSON definition, and its label field carries another. The code toggles a class on the label with FieldLabel.setClass as the state changes.",
  section: "Appearance",
  tags: ["classes","FieldLabel.setClass","field_label","class"],
  docs: [
    "repo/packages/docs/docs/guides/configure/appearance/css.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
