// Day/night timeline tweening the CSS variables of the scene
import { createTimeline } from 'animejs';
import type { Timeline } from 'animejs';

// Keyframes of the day, each a full set of variables. They are chained dawn, day, dusk, night, dawn.
const STATES: Record<string, string | number>[] = [
  { '--sky-a': '#5b6cb4', '--sky-b': '#f7b98c', '--lt': 0.78, '--ll': 1, '--lr': 0.5, '--ink': '#2a2552', '--stars': 0.1, '--night': 0.1, '--ox': 0.14, '--oy': 0.74, '--orb': '#ffd9a8' },
  { '--sky-a': '#4a97dd', '--sky-b': '#cfe8f4', '--lt': 1, '--ll': 0.82, '--lr': 0.7, '--ink': '#22305c', '--stars': 0, '--night': 0, '--ox': 0.5, '--oy': 0.12, '--orb': '#fff3b8' },
  { '--sky-a': '#3a3a7c', '--sky-b': '#f2845a', '--lt': 0.7, '--ll': 0.5, '--lr': 1, '--ink': '#2b1d4e', '--stars': 0.35, '--night': 0.5, '--ox': 0.86, '--oy': 0.72, '--orb': '#ff9a64' },
  { '--sky-a': '#060a24', '--sky-b': '#1e2858', '--lt': 0.42, '--ll': 0.32, '--lr': 0.26, '--ink': '#03051a', '--stars': 1, '--night': 1, '--ox': 0.4, '--oy': 0.14, '--orb': '#dfe8ff' },
];

export const NIGHT_FROM = 0.47;
export const NIGHT_TO = 0.92;

export interface Cycle {
  tl: Timeline;
  phase: () => number;
  seek: (p: number) => void;
}

export const createCycle = (stage: HTMLElement, duration: number, onPhase: (p: number) => void): Cycle => {
  const phase = (): number => tl.iterationProgress;
  const tl = createTimeline({
    loop: true,
    defaults: { ease: 'inOutSine', duration: duration / 4 },
    onUpdate: () => onPhase(phase()),
  });
  for (let k = 0; k < 4; k++) {
    const from = STATES[k]!;
    const to = STATES[(k + 1) % 4]!;
    const props: Record<string, [string | number, string | number]> = {};
    for (const key of Object.keys(from)) props[key] = [from[key]!, to[key]!];
    tl.add(stage, props, (duration / 4) * k);
  }
  return {
    tl,
    phase,
    seek: (p) => {
      tl.seek(p * duration);
      onPhase(p);
    },
  };
};
