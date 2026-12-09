// blockly example: A Custom Serializer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A Custom Serializer",
  summary: "A registered serializer saves a \"notes\" string under its own key in the workspace JSON and restores it on load. It is scoped to this workspace and unregistered when the example is removed.",
  section: "Serialization",
  tags: ["serialization.registry.register","unregister","priority","save","load","clear"],
  docs: [
    "repo/packages/docs/docs/guides/configure/serialization.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
