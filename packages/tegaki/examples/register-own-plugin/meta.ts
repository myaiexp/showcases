// tegaki example: registerPlugin: Name Your Own
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "registerPlugin: Name Your Own",
  summary:
    "Once a factory is registered, plugins can name it as plain data: 'taper', or ['your-name', { options }]. Here an own createPlugin factory is registered next to the built-in taper and listed by name only, the way an attribute or a JSON config would.",
  section: "Writing plugins",
  tags: ["registerPlugin","getPlugin","createPlugin","plugins"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
