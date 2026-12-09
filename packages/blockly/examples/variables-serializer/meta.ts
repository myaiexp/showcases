// blockly example: Serialize Only Variables
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Serialize Only Variables",
  summary: "A single serializer is used on its own: only the variables are saved, then loaded into a second, empty workspace, with no blocks.",
  section: "Serialization",
  tags: ["serialization.variables.VariableSerializer","save","load","getVariableMap"],
  docs: [
    "repo/packages/docs/docs/guides/configure/serialization.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
