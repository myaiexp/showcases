// d3 example: A chord diagram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A chord diagram",
  summary: "d3.chord lays a symmetric matrix out as arcs for each district and ribbons for the flows between them. Hovering an arc fades every ribbon that does not touch it; in a card the highlight tours the groups.",
  section: "d3-chord",
  tags: ["chord","chord.groups","ribbon","d3.arc","chord.padAngle"],
  docs: ["repo/docs/d3-chord.md","repo/docs/d3-chord/chord.md","repo/docs/d3-chord/ribbon.md","repo/docs/d3-shape/arc.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
