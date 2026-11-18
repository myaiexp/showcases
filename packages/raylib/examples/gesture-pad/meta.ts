// raylib example: Gesture pad
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gesture pad',
  summary: 'raylib\'s gesture recogniser turns the mouse (or touches) into taps, holds, drags, swipes and pinches. Each is drawn as it is detected, a swiped orb flies off, and a log lists them; a scripted demo plays the same visuals.',
  section: 'Core',
  tags: ['SetGesturesEnabled', 'GetGestureDetected', 'GetGestureDragVector', 'GetGestureHoldDuration', 'GetGesturePinchVector', 'GetTouchPosition'],
  docs: ['repo/src/raylib.h', 'repo/src/rgestures.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
