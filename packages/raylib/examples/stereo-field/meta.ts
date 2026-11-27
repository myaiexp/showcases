// raylib example: Stereo field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stereo field',
  summary: 'Drag looping voices around a listener: distance sets the volume and the side sets the pan. Five synthesised loops, with LoadSoundAlias giving every extra copy its own position.',
  section: 'Audio',
  tags: ['LoadSoundAlias', 'SetSoundPan', 'SetSoundVolume', 'LoadSoundFromWave', 'IsSoundPlaying', 'DrawCircleV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
