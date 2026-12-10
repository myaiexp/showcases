// crashcat example: Sleeping Bodies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sleeping Bodies",
  summary:
    "A heap settles and each body turns grey as body.sleeping becomes true; one body has allowSleeping false and stays awake. A slider sets timeBeforeSleep.",
  section: "Rigid Bodies",
  tags: ["body.sleeping", "allowSleeping", "sleeping.timeBeforeSleep"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/world-settings.ts", "repo/src/body/sleep.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
