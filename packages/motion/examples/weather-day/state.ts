// The motion values every part shares: the strip's x and the hour mapped from it, the pager's x and y, the city position
import { mapValue, motionValue, springValue, transformValue, type MotionValue } from 'motion';
import type { Live } from '../../shared/live.ts';
import { createWorld, type World } from './data.ts';
import { sampleCities, type Key } from './forecast.ts';
import { CELL, LAST_HOUR, lerp } from './logic.ts';

export interface State {
  world: World;
  /** The strip's x. The gesture moves it; the hour is a mapValue of it. */
  stripX: MotionValue<number>;
  hour: MotionValue<number>;
  /** The pager row's x and y (swipe, pull) and the city position they give, 0 to 2. */
  pagerX: MotionValue<number>;
  pagerY: MotionValue<number>;
  cityPos: MotionValue<number>;
  /** Size of the scene in px, set when it resizes. */
  width: MotionValue<number>;
  height: MotionValue<number>;
  /** 0 to 1 over a refresh: from the previous forecasts to the new ones. Also the redraw signal. */
  mix: MotionValue<number>;
  /** The pager's x followed by a spring, for the clouds' parallax. */
  shift: MotionValue<number>;
  /** Today's weather where the scene is looking: the hour and the city position. */
  weather(key: Key): number;
}

export function createState(live: Live): State {
  const world = createWorld();
  const stripX = motionValue(0);
  const pagerX = motionValue(0);
  const pagerY = motionValue(0);
  const width = motionValue(560);
  const height = motionValue(320);
  const mix = motionValue(1);
  const hour = mapValue(stripX, [0, -LAST_HOUR * CELL], [0, LAST_HOUR]);
  const cityPos = transformValue(() => Math.min(2, Math.max(0, -pagerX.get() / Math.max(1, width.get()))));
  const shift = springValue(pagerX, { stiffness: 90, damping: 20 });
  live.onDispose(() => [stripX, pagerX, pagerY, width, height, mix, hour, cityPos, shift].forEach((v) => v.destroy()));
  const weather = (key: Key): number => {
    const now = sampleCities(world.cur, hour.get(), cityPos.get(), key);
    const t = mix.get();
    return t >= 1 ? now : lerp(sampleCities(world.prev, hour.get(), cityPos.get(), key), now, t);
  };
  return { world, stripX, hour, pagerX, pagerY, cityPos, width, height, mix, shift, weather };
}
