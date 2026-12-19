// Robot Puppet: an emote is rest, then the move, then rest again, nested in one timeline
import { gsap } from 'gsap';
import { dance, sleep, think, tickle } from './emotes-b.ts';
import { jump, wave } from './emotes-a.ts';
import { type Kit, toNeutral } from './pose.ts';

export type EmoteName = 'wave' | 'jump' | 'dance' | 'sleep' | 'think' | 'tickle';

export const EMOTES: { name: EmoteName; label: string; key: string }[] = [
  { name: 'wave', label: 'Wave', key: '1' },
  { name: 'jump', label: 'Jump', key: '2' },
  { name: 'dance', label: 'Dance', key: '3' },
  { name: 'sleep', label: 'Sleep', key: '4' },
  { name: 'think', label: 'Think', key: '5' },
  { name: 'tickle', label: 'Tickle', key: 'T' },
];

const GIGGLES = ['Hee hee!', 'Ha! Stop it!', 'That tickles!', 'Hehehe!'];
let giggleAt = 0;

/**
 * The master timeline for one emote: ease to neutral, play the move, ease to neutral again. Built in an
 * input handler or a preview callback (no context active), so the caller tracks it with live.
 */
export function buildEmote(name: EmoteName, kit: Kit): gsap.core.Timeline {
  const move =
    name === 'wave' ? wave(kit)
    : name === 'jump' ? jump(kit)
    : name === 'dance' ? dance(kit)
    : name === 'sleep' ? sleep(kit)
    : name === 'think' ? think(kit)
    : tickle(kit, GIGGLES[giggleAt++ % GIGGLES.length] ?? 'Hee hee!');
  // A tickle answers a tap at once, so its lead-in is shorter than the others'
  const lead = name === 'tickle' ? 0.12 : 0.35;
  return gsap.timeline().add(toNeutral(kit, lead)).add(move).add(toNeutral(kit, 0.45));
}
