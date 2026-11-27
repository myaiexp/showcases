// raylib example: Input recorder
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Input recorder',
  summary: 'Draw with the mouse while raylib records the input as automation events, then replay the tape with a ghost cursor that redraws it. A demo tape is written event by event in code.',
  section: 'Core',
  tags: ['StartAutomationEventRecording', 'SetAutomationEventList', 'PlayAutomationEvent', 'LoadAutomationEventList', 'LoadRenderTexture', 'BeginTextureMode'],
  docs: ['repo/src/raylib.h', 'repo/src/config.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
