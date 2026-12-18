// Game-over timeline: a sway, then a staggered tumble of the tower
import { createTimeline, stagger, utils } from 'animejs';
import { LEVEL_H, type Box, type Scene } from './scene.ts';

export function collapse(scene: Scene, boxes: Box[], rest: { y: number; hue: number }, onDone: () => void) {
  const draw = (): void => boxes.forEach(scene.drawBox);
  const cam = scene.cam;
  const tilt = (to: number) => ({ to, duration: 180, ease: 'inOutSine' });

  return createTimeline({ onComplete: onDone })
    // 1. the tower sways, each swing wider than the last
    .add(cam, { sway: [tilt(3), tilt(-4), tilt(6.5)], onUpdate: scene.drawWorld })
    // 2. every level tumbles away, the top one first
    .add(
      boxes,
      {
        y: (t: object) => (t as Box).y - 7 - boxes.length * LEVEL_H,
        x: (t: object) => (t as Box).x + utils.random(-1.6, 1.6, 2),
        z: (t: object) => (t as Box).z + utils.random(-1.6, 1.6, 2),
        rx: () => utils.random(-260, 260),
        rz: () => utils.random(-260, 260),
        o: 0,
        duration: 900,
        ease: 'inQuad',
        delay: stagger(40, { from: 'last' }),
        onUpdate: draw,
      },
      '-=60',
    )
    .add(cam, { sway: 0, duration: 500, ease: 'outQuad', onUpdate: scene.drawWorld }, '<+=150')
    // 3. the camera settles back onto the base while the last pieces fall
    .add(cam, { y: rest.y, hue: rest.hue, duration: 900, ease: 'inOutQuad', onUpdate: scene.drawWorld }, '-=800');
}
