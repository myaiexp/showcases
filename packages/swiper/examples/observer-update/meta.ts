// swiper example: Observer Update
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Observer Update",
  summary:
    "Two rows get a slide appended with plain DOM calls: the observer: true row notices through its MutationObserver and fires observerUpdate, the other keeps its old slide count until update() is called.",
  section: "Methods & Properties",
  tags: ["observer", "observerUpdate", "update", "slides"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/core/core.ts",
    "repo/src/types/events.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
