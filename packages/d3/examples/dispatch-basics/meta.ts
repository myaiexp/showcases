// d3 example: d3.dispatch: named events and callbacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "d3.dispatch: named events and callbacks",
  summary: "A dispatch object with three event types, and listeners attached in several ways. Typenames with a dot (start.a, start.b) keep listeners apart, call passes this and arguments, and copy makes an independent dispatcher. Every call lights the listeners it reached.",
  section: "d3-dispatch",
  tags: ["dispatch","dispatch.on","dispatch.call","dispatch.apply","dispatch.copy"],
  docs: [
    "repo/docs/d3-dispatch.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
