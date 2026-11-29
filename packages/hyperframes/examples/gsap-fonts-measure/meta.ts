// hyperframes example: Load the font before measuring
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Load the font before measuring",
  summary:
    "The headline is created by script, so its face is not requested by any existing markup. document.fonts.load(\"700 112px LocalFace\", text) loads it first; only then does the script measure the text, size the underline to it and register the finished timeline, as the docs' font example does. The face is a local() font: no file is fetched.",
  section: "GSAP animation",
  tags: ["document.fonts.load", "@font-face local()", "getBoundingClientRect", "async timeline registration", "window.__timelines"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
