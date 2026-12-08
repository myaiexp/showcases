// melonjs example: Context Loss and Restore Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Context Loss and Restore Events',
  summary:
    'A GPU context can be lost at any time; melonJS rebuilds its shaders and batchers and emits event.ONCONTEXT_LOST and event.ONCONTEXT_RESTORED so a game can re-acquire anything it held by raw handle. A button forces a loss with the WEBGL_lose_context extension.',
  section: 'Renderer backends',
  tags: ['event.ONCONTEXT_LOST', 'event.ONCONTEXT_RESTORED', 'isContextValid', 'event.on', 'WEBGL_lose_context'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderer-backends/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
