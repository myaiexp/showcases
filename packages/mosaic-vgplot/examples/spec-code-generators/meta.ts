// mosaic-vgplot example: astToESM and astToPython
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "astToESM and astToPython",
  summary:
    "The same parsed spec becomes JavaScript with astToESM or Python with astToPython, both calling the vgplot API. Pick a format to read the generated code beneath the running app.",
  section: "Spec",
  tags: ["parseSpec", "astToDOM", "astToESM", "astToPython", "toJSON"],
  docs: [
    "repo/docs/api/spec/parser-generators.md",
    "repo/docs/spec/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
