// d3 example: Events: on, pointer, pointers and dispatch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Events: on, pointer, pointers and dispatch",
  summary: "A pad that listens with selection.on, turns each event into pad coordinates with d3.pointer, lists the touches with d3.pointers, and fires its own custom event with selection.dispatch. Namespaced listeners (click.dot, click.log) coexist.",
  section: "d3-selection",
  tags: ["selection.on","selection.dispatch","d3.pointer","d3.pointers","d3.select"],
  docs: [
    "repo/docs/d3-selection/events.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
