// The README's quick-start world: moving and not-moving layers
//
// Examples about world settings, layers or registration write all of this out instead.
import {
  addBroadphaseLayer,
  addObjectLayer,
  createWorld,
  createWorldSettings,
  enableCollision,
  registerAll,
  type World,
  type WorldSettings,
} from 'crashcat';
import type { Vec3 } from 'mathcat';

// The shape and constraint registry is page-wide and registration only adds, so this runs once.
registerAll();

export interface QuickWorld {
  world: World;
  /** Object layer for dynamic and kinematic bodies. */
  MOVING: number;
  /** Object layer for static bodies. */
  STATIC: number;
}

/**
 * Builds the quick-start world: broadphase layers "moving" and "not moving", one object layer in
 * each, moving colliding with both. `configure` edits the settings before the world is created.
 */
export function quickWorld(gravity: Vec3 = [0, -9.81, 0], configure?: (s: WorldSettings) => void): QuickWorld {
  const settings = createWorldSettings();
  const BROADPHASE_MOVING = addBroadphaseLayer(settings);
  const BROADPHASE_NOT_MOVING = addBroadphaseLayer(settings);
  const MOVING = addObjectLayer(settings, BROADPHASE_MOVING);
  const STATIC = addObjectLayer(settings, BROADPHASE_NOT_MOVING);
  enableCollision(settings, MOVING, STATIC);
  enableCollision(settings, MOVING, MOVING);
  settings.gravity = [...gravity];
  configure?.(settings);
  return { world: createWorld(settings), MOVING, STATIC };
}
