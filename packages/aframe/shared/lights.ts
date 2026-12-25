// A-Frame's default lights, brought back after an example removes its own
import type { Stage } from './frame.ts';

/**
 * Call after removing the scene's last light. A-Frame adds its default lights once, when the scene loads,
 * and takes them out for good when a light is added (systems/light.js), so without this the scene goes dark.
 * Does nothing while the default lights are there.
 */
export function restoreDefaultLights(stage: Stage): void {
  const system = stage.scene.systems.light;
  system.userDefinedLights = false;
  system.setupDefaultLights();
}
