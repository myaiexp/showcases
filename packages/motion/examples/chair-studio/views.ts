// Camera presets on springs, and the scroll pose
import type { Live } from '../../shared/live.ts';
import type { ThreeStage } from '../../shared/three.ts';
import { HOME, VIEWS, type ViewName } from './data.ts';
import { fitScale, zoomPose, type Pose } from './logic.ts';

export interface Views {
  /** Springs the camera to a preset (or any pose); `instant` jumps. */
  go(pose: Pose | ViewName, how?: 'spring' | 'follow' | 'instant'): void;
  /** Pulls the camera back along its sight line (the explode makes the chair wider). */
  spread(k: number): void;
  /** Re-aims for a new canvas size. */
  refit(): void;
  /** The look-at point; the stage reads it every frame. */
  look: { x: number; y: number; z: number };
}

const SPRING = { type: 'spring', visualDuration: 1.0, bounce: 0.08 } as const;
// A scroll scrubs the camera, so its spring is short and critically damped: it trails the finger, then settles.
const FOLLOW = { type: 'spring', visualDuration: 0.3, bounce: 0 } as const;

export function createViews(stage: ThreeStage, live: Live): Views {
  const look = { x: HOME.look[0], y: HOME.look[1], z: HOME.look[2] };
  let pose: Pose = HOME;
  let k = 1;

  const apply = (how: 'spring' | 'follow' | 'instant'): void => {
    const p = zoomPose(pose, fitScale(stage.camera.aspect) * k);
    const [x, y, z] = p.pos;
    const opts = how === 'instant' ? { duration: 0 } : how === 'follow' ? FOLLOW : SPRING;
    // The camera is an Object3D, so x, y and z are its position; the look-at point is a plain object.
    live.slot('cam:pos').animate(stage.camera, { x, y, z }, opts);
    live.slot('cam:look').animate(look, { x: p.look[0], y: p.look[1], z: p.look[2] }, opts);
  };
  stage.camera.position.set(...zoomPose(pose, fitScale(stage.camera.aspect)).pos);

  return {
    look,
    go(to, how = 'spring') {
      pose = typeof to === 'string' ? VIEWS[to].pose : to;
      apply(how);
    },
    spread(next) {
      k = next;
      apply('spring');
    },
    refit: () => apply('instant'),
  };
}
