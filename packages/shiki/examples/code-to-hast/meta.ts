// shiki example: The hast tree
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The hast tree",
  summary:
    "Highlighted CSS beside the tree it came from: root, pre, code, one span per line and one per token, each with its style. codeToHast stops before the HTML string, so you can walk, edit or hand the tree to the unified ecosystem.",
  section: "Usage",
  tags: ["codeToHast", "hast", "Root", "Element"],
  docs: ["repo/docs/api.md", "repo/docs/guide/install.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
