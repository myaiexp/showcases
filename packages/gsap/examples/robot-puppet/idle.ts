// Robot Puppet: the idle layer, long-lived loops that start no tweens of their own (breathing, antenna, blink, glows)
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { CustomWiggle } from 'gsap/CustomWiggle';
import { PIVOT } from './svg.ts';
import type { Rig } from './rig.ts';

gsap.registerPlugin(CustomEase, CustomWiggle);

/** Call inside the context. Idle loops own breath, antIdle, tipGlow, chestGlow and the blink wrappers; emotes leave those alone. */
export function startIdle(rig: Rig): void {
  // Breathing: the torso, head and arms share the breath group, so the whole upper body rises a little
  gsap.to(rig.breath, { scaleY: 1.022, scaleX: 0.995, duration: 1.7, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // The antenna settles on a decaying wiggle, rests, and is flicked again
  const sway = CustomWiggle.create('robot-puppet-antenna', { wiggles: 7, type: 'easeOut' });
  gsap.to(rig.antIdle, { rotation: 9, duration: 2.6, ease: sway, repeat: -1, repeatDelay: 1.4 });
  gsap.to(rig.tipGlow, { opacity: 0.7, scale: 1.3, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to(rig.chestGlow, { opacity: 0.55, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // Blinks at uneven gaps, one double blink, all on one repeating timeline
  const blink = gsap.timeline({ repeat: -1 });
  for (const at of [2.1, 5.2, 5.55, 8.6]) {
    blink.to(rig.blink, { scaleY: 0.08, duration: 0.07, ease: 'power1.in', yoyo: true, repeat: 1 }, at);
  }
  blink.to({}, { duration: 0.01 }, 10.4);
}

/** Pivots are set once: svgOrigin then holds for every later tween on the group. */
export function setPivots(rig: Rig): void {
  const at = (target: Element | Element[], origin: string): void => {
    gsap.set(target, { svgOrigin: origin });
  };
  at(rig.root, PIVOT.feet);
  at(rig.shadow, PIVOT.shadow);
  at(rig.breath, PIVOT.hip);
  at(rig.head, PIVOT.neck);
  at([rig.antKick, rig.antIdle], PIVOT.antenna);
  at(rig.tipGlow, PIVOT.tip);
  at(rig.chest, PIVOT.chest);
  at(rig.upperL, PIVOT.shoulderL);
  at(rig.upperR, PIVOT.shoulderR);
  at(rig.lowerL, PIVOT.elbowL);
  at(rig.lowerR, PIVOT.elbowR);
  at(rig.legL, PIVOT.hipL);
  at(rig.legR, PIVOT.hipR);
  at([rig.blink[0]!, rig.lids[0]!], PIVOT.eyeL);
  at([rig.blink[1]!, rig.lids[1]!], PIVOT.eyeR);
  at(rig.thought, PIVOT.thought);
}
