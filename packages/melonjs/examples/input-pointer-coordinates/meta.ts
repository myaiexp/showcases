// melonjs example: World versus screen pointer coordinates under a moving camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'World versus screen pointer coordinates under a moving camera',
  summary:
    'The camera pans across a wide world while a whole-screen handler on app.viewport drops a marker on each click. The read-out shows gameWorldX beside gameScreenX: the marker uses world coordinates and stays in the world.',
  section: 'Input',
  tags: ['pointer.gameWorldX', 'pointer.gameScreenX', 'app.viewport', 'registerPointerEvent', 'viewport.moveTo'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
