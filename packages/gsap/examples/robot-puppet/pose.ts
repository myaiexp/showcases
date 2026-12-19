// Robot Puppet: the neutral pose, the shared kit the emotes draw on, and the tween that eases back to rest
import { gsap } from 'gsap';
import { CustomBounce } from 'gsap/CustomBounce';
import { CustomEase } from 'gsap/CustomEase';
import { CustomWiggle } from 'gsap/CustomWiggle';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { Face } from './face.ts';
import { MOUTH } from './mouths.ts';
import type { Rig } from './rig.ts';

gsap.registerPlugin(CustomEase, CustomBounce, CustomWiggle, MorphSVGPlugin, MotionPathPlugin);

export interface Kit {
  rig: Rig;
  face: Face;
  /** CustomBounce: a landing that bounces, and the squash that peaks on each impact. */
  bounce: gsap.EaseFunction;
  squash: gsap.EaseFunction;
  /** CustomWiggle: a giggle shake, and a decaying flick for the antenna. */
  giggle: gsap.EaseFunction;
  flick: gsap.EaseFunction;
}

/** Eases are created once per mount and passed directly; their registered ids carry the slug. */
export function makeKit(rig: Rig, face: Face): Kit {
  const bounce = CustomBounce.create('robot-puppet-land', { strength: 0.55, squash: 2.4, squashID: 'robot-puppet-land-squash' });
  return {
    rig,
    face,
    bounce,
    // CustomBounce returns only the bounce ease; the squash ease it registered comes back as an object here
    squash: CustomEase.get('robot-puppet-land-squash'),
    giggle: CustomWiggle.create('robot-puppet-giggle', { wiggles: 9, type: 'uniform' }),
    flick: CustomWiggle.create('robot-puppet-flick', { wiggles: 6, type: 'easeOut' }),
  };
}

type Entry = [Element | Element[], gsap.TweenVars];

function entries(r: Rig): Entry[] {
  return [
    [r.root, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 }],
    [r.head, { x: 0, y: 0, rotation: 0 }],
    [r.upperL, { rotation: 7 }],
    [r.lowerL, { rotation: -5 }],
    [r.upperR, { rotation: -7 }],
    [r.lowerR, { rotation: 5 }],
    [[r.legL, r.legR], { rotation: 0 }],
    [r.lids, { scaleY: 1 }],
    [r.antKick, { rotation: 0 }],
    [r.chest, { scale: 1, opacity: 1 }],
    [r.shadow, { scale: 1, opacity: 1 }],
    [r.zees, { opacity: 0 }],
    [r.thought, { opacity: 0, scale: 0.4 }],
    [r.dots, { y: 0 }],
  ];
}

/** Puts the rig in its resting pose with no animation (first paint). */
export function setNeutral(r: Rig): void {
  for (const [target, vars] of entries(r)) gsap.set(target, vars);
  r.mouth.setAttribute('d', MOUTH.neutral);
}

/** A short timeline easing every limb, the face and the extras back to rest; an emote starts and ends with one. */
export function toNeutral(kit: Kit, duration: number): gsap.core.Timeline {
  const tl = gsap.timeline();
  for (const [target, vars] of entries(kit.rig)) tl.to(target, { ...vars, duration, ease: 'power2.inOut' }, 0);
  tl.to(kit.rig.mouth, kit.face.mouth('neutral', duration), 0);
  tl.call(kit.face.unglance, [], 0);
  return tl;
}

/** A gap in a timeline of the given length. */
export function hold(tl: gsap.core.Timeline, seconds: number): void {
  tl.to({}, { duration: seconds });
}
