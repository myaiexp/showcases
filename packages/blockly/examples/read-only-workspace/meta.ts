// blockly example: Read-only Workspace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Read-only Workspace",
  summary: "A workspace that can be locked to viewing only. The toolbox and trashcan disappear on injection with readOnly; the toggle flips setIsReadOnly at runtime.",
  section: "Workspace",
  tags: ["readOnly","setIsReadOnly","isReadOnly"],
  docs: [
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
