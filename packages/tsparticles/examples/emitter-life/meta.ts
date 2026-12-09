// tsparticles example: Emitter: life and bursts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Emitter: life and bursts",
  summary:
    "life makes an emitter switch itself on and off: it runs for duration seconds, rests for delay seconds, and repeats (count 0 is forever).",
  section: "Plugins",
  tags: ["emitters", "emitters.life.duration", "emitters.life.delay", "emitters.life.count", "emitters.life.wait"],
  docs: ["repo/markdown/Options/Plugins/Emitters.md", "repo/plugins/emitters/README.md"],
  provenance: 'pure',
  added: '2026-12-09',
});
