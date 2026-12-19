// Robot Puppet: the Wave and Jump emotes
import { gsap } from 'gsap';
import { type Kit, hold } from './pose.ts';

/** The right arm goes up from the shoulder and the forearm waves about the elbow, both from keyframes. */
export function wave(kit: Kit): gsap.core.Timeline {
  const { rig, face } = kit;
  const t = gsap.timeline();
  t.to(rig.upperR, {
    keyframes: [
      { rotation: -150, duration: 0.5, ease: 'back.out(1.6)' },
      { rotation: -138, duration: 1.9, ease: 'sine.inOut' },
      { rotation: -7, duration: 0.5, ease: 'power2.inOut' },
    ],
  }, 0);
  t.to(rig.lowerR, {
    keyframes: {
      '12%': { rotation: 30 },
      '30%': { rotation: -26 },
      '48%': { rotation: 30 },
      '66%': { rotation: -26 },
      '84%': { rotation: 24 },
      '100%': { rotation: 5 },
      easeEach: 'sine.inOut',
    },
    duration: 2.6,
  }, 0.4);
  t.to(rig.upperL, { rotation: 14, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 0.2);
  t.to(rig.head, { rotation: 7, y: -3, duration: 0.5, ease: 'sine.out' }, 0.1);
  t.to(rig.head, { rotation: 0, y: 0, duration: 0.5, ease: 'sine.inOut' }, 2.5);
  t.to(rig.antKick, { rotation: 12, duration: 1.4, ease: kit.flick }, 0.4);
  t.to(rig.mouth, face.mouth('smile'), 0.1);
  t.call(face.say, ['Hi there!'], 0.15);
  hold(t, 0.2);
  return t;
}

/** Squat, launch stretched, then fall on a CustomBounce with the squash ease peaking at each landing. */
export function jump(kit: Kit): gsap.core.Timeline {
  const { rig, face } = kit;
  const t = gsap.timeline();
  t.to(rig.root, { scaleY: 0.8, scaleX: 1.13, duration: 0.3, ease: 'power2.out' }, 0);
  t.to(rig.head, { y: 5, duration: 0.3, ease: 'power2.out' }, 0);
  t.to(rig.upperL, { rotation: 28, duration: 0.3 }, 0);
  t.to(rig.upperR, { rotation: -28, duration: 0.3 }, 0);
  t.to(rig.mouth, face.mouth('o', 0.2), 0.3);
  t.call(face.say, ['Wheee!'], 0.32);
  // Launch
  t.to(rig.root, { y: -110, scaleY: 1.12, scaleX: 0.91, duration: 0.36, ease: 'power2.out' }, 0.3);
  t.to(rig.head, { y: -6, duration: 0.3, ease: 'power2.out' }, 0.32);
  t.to(rig.upperL, { rotation: 158, duration: 0.34, ease: 'power2.out' }, 0.3);
  t.to(rig.upperR, { rotation: -158, duration: 0.34, ease: 'power2.out' }, 0.3);
  t.to([rig.legL, rig.legR], { rotation: (i: number) => (i ? -9 : 9), duration: 0.3 }, 0.34);
  t.to(rig.shadow, { scale: 0.55, opacity: 0.45, duration: 0.36, ease: 'power2.out' }, 0.3);
  // Apex: the stretch relaxes, then the fall
  t.to(rig.root, { scaleX: 1, scaleY: 1, duration: 0.2, ease: 'sine.inOut' }, 0.66);
  t.to(rig.root, { y: 0, duration: 1.05, ease: kit.bounce }, 0.86);
  t.to(rig.root, { scaleX: 1.2, scaleY: 0.78, duration: 1.05, ease: kit.squash }, 0.86);
  t.to(rig.shadow, { scale: 1, opacity: 1, duration: 1.05, ease: kit.bounce }, 0.86);
  t.to(rig.head, { y: 0, duration: 0.5, ease: 'back.out(2)' }, 0.95);
  t.to([rig.legL, rig.legR], { rotation: 0, duration: 0.3 }, 0.95);
  t.to(rig.upperL, { rotation: 7, duration: 0.7, ease: 'back.out(1.8)' }, 1.05);
  t.to(rig.upperR, { rotation: -7, duration: 0.7, ease: 'back.out(1.8)' }, 1.05);
  t.to(rig.antKick, { rotation: -14, duration: 1.2, ease: kit.flick }, 1.2);
  t.to(rig.mouth, face.mouth('smile'), 1.2);
  hold(t, 0.4);
  return t;
}
