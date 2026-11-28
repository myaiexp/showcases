// paper-js example: Tools: Lines and Clouds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tools: Lines and Clouds",
  summary:
    "Two Tool objects share a mouse down handler; one adds segments, the other uses minDistance and arcTo for cloudy lines. Tool#activate switches between them.",
  section: "Getting started",
  tags: ["Tool","Tool#activate","Tool#minDistance","Path#arcTo"],
  docs: ["repo/content/07-Tutorials/01-Getting Started/02-Using JavaScript Directly/tutorial.txt","repo/content/08-Reference/Tool/class.txt","repo/content/08-Reference/Path/class.txt"],
  provenance: 'pure',
  added: '2026-11-28',
});
