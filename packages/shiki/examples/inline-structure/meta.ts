// shiki example: Inline structure
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Inline structure",
  summary:
    "Highlighted code running inside a sentence. With structure: 'inline' Shiki drops the pre, code and line wrappers and emits bare token spans with br between lines, and no background, so the code sits in a paragraph like any other text.",
  section: "Usage",
  tags: ["codeToHtml", "structure: 'inline'"],
  docs: ["repo/packages/types/src/options.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
