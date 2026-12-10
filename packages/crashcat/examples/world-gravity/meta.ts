// crashcat example: World gravity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "World gravity",
  summary:
    "The world gravity vector turns round a closed glass box and its seventy loose bodies tumble after it; gravityEnabled switches it off.",
  section: "Physics World",
  tags: ["worldSettings.gravity", "worldSettings.gravityEnabled", "allowSleeping"],
  docs: ["repo/README.md", "repo/src/world-settings.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
