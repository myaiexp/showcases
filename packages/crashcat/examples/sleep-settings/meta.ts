// crashcat example: Sleep settings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sleep settings",
  summary:
    "A pile of crates coloured by body.sleeping while you change worldSettings.sleeping: timeBeforeSleep, pointVelocitySleepThreshold and allowSleeping.",
  section: "Physics World",
  tags: ["worldSettings.sleeping.timeBeforeSleep", "pointVelocitySleepThreshold", "allowSleeping", "body.sleeping"],
  docs: ["repo/README.md", "repo/src/world-settings.ts", "repo/src/body/sleep.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
