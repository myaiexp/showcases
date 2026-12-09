// blockly example: XML Save and Load
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "XML Save and Load",
  summary: "The older XML serialization of the same program, shown pretty-printed. Clear and Load re-creates the blocks from the XML text.",
  section: "Serialization",
  tags: ["Xml.workspaceToDom","Xml.domToPrettyText","Xml.textToDom","Xml.domToWorkspace"],
  docs: [
    "repo/packages/docs/docs/guides/configure/serialization.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
