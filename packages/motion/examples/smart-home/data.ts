// The rooms, their starting state and the three scenes' target states
import type { RoomState } from './model.ts';

export type RoomId = 'living' | 'kitchen' | 'bedroom' | 'study';
export type SceneId = 'morning' | 'movie' | 'night';

export interface RoomDef {
  id: RoomId;
  name: string;
  /** The room's own temperature, which the setpoint is compared with. */
  ambient: number;
  start: RoomState;
}

export const ROOMS: readonly RoomDef[] = [
  { id: 'living', name: 'Living room', ambient: 20.4, start: { light: 0.7, temp: 21.5, open: 1, locked: false } },
  { id: 'kitchen', name: 'Kitchen', ambient: 21.8, start: { light: 0.9, temp: 21, open: 0.6, locked: false } },
  { id: 'bedroom', name: 'Bedroom', ambient: 19.2, start: { light: 0.25, temp: 19, open: 0.3, locked: true } },
  { id: 'study', name: 'Study', ambient: 20.8, start: { light: 0.55, temp: 22, open: 0.85, locked: false } },
];

export const SCENES: readonly { id: SceneId; name: string }[] = [
  { id: 'morning', name: 'Morning' },
  { id: 'movie', name: 'Movie' },
  { id: 'night', name: 'Night' },
];

const TARGETS: Record<SceneId, Record<RoomId, RoomState>> = {
  morning: {
    living: { light: 0.65, temp: 21.5, open: 1, locked: false },
    kitchen: { light: 0.95, temp: 21.5, open: 1, locked: false },
    bedroom: { light: 0.5, temp: 20, open: 1, locked: false },
    study: { light: 0.6, temp: 21, open: 0.9, locked: false },
  },
  movie: {
    living: { light: 0.08, temp: 22.5, open: 0, locked: false },
    kitchen: { light: 0.2, temp: 20, open: 0.15, locked: false },
    bedroom: { light: 0, temp: 19, open: 0.2, locked: false },
    study: { light: 0.12, temp: 20, open: 0, locked: false },
  },
  night: {
    living: { light: 0.04, temp: 18, open: 0, locked: true },
    kitchen: { light: 0, temp: 17.5, open: 0, locked: true },
    bedroom: { light: 0.1, temp: 18.5, open: 0, locked: true },
    study: { light: 0, temp: 17, open: 0, locked: true },
  },
};

/** What a scene sets in one room. */
export function sceneTargets(scene: SceneId, room: RoomId): RoomState {
  return { ...TARGETS[scene][room] };
}
