// hyperframes example: An image variable with data-var-src
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "An image variable with data-var-src",
  summary:
    "<img data-var-src=\"logo\"> takes its picture from a variable declared as an image. The three marks are painted on a canvas in main.ts and passed as data: URLs (the runtime accepts data:image/ for data-var-src), next to a bound brand name and an accent colour. Pick a brand in the full view.",
  section: "Variables",
  tags: ["data-var-src", "image variable", "data-var-text", "var(--id)", "files", "toDataURL"],
  docs: ["repo/docs/concepts/variables.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
