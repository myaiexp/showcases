// The card's script: every 2.5 s a new district size, method and nudged shares
import type { Stage } from '../../shared/stage.ts';
import { SCENES, type Scene } from './data.ts';

/** `apply` sets the model absolutely, so the loop never drifts. Scene 0 is already on screen. */
export function runCard(stage: Stage, apply: (scene: Scene) => void): void {
  stage.every(2500, (i) => apply(SCENES[i % SCENES.length]!));
}
